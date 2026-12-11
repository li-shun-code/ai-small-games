import { useEffect, useState } from 'react';
import { CheckCircle2, Compass, HelpCircle, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { STORY_PUZZLES_BY_ID } from '../engine/storyLoader';
import { useXiuxianStore } from '../store/useXiuxianStore';

export function StoryPuzzleModal() {
  const activePuzzleId = useXiuxianStore((s) => s.activePuzzleId);
  const setActivePuzzleId = useXiuxianStore((s) => s.setActivePuzzleId);
  const solveStoryPuzzle = useXiuxianStore((s) => s.solveStoryPuzzle);

  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setFeedback(null);
    setShowHint(false);
  }, [activePuzzleId]);

  if (!activePuzzleId) return null;
  const puzzle = STORY_PUZZLES_BY_ID[activePuzzleId];
  if (!puzzle) return null;

  const handleClose = () => {
    setFeedback(null);
    setShowHint(false);
    setActivePuzzleId(null);
  };

  const handlePick = (idx: number) => {
    if (feedback?.correct) return;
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
        className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border-2 border-amber-400/55 bg-[#0a1022]/98 p-5 shadow-[0_0_55px_rgba(251,191,36,0.28)]"
      >
        <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-amber-300" />
            <div>
              <h3 className="font-serif-cn text-lg font-bold text-amber-100">
                古阵解密 · {puzzle.title}
              </h3>
              <p className="text-[11px] text-slate-400">
                破译奖励：修为 +{puzzle.reward.cultivation} · 灵石 +{puzzle.reward.spiritStones}（答错扣气血 {puzzle.penalty.hp}）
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

        {/* 线索卷宗直接展开展示，方便玩家推理无需瞎猜 */}
        <div className="mt-3 space-y-1.5 rounded-xl border border-sky-400/25 bg-sky-950/25 p-3">
          <p className="text-[11px] font-bold text-sky-300">✦ 现场线索与供词</p>
          {puzzle.clues.map((clue, idx) => (
            <p key={idx} className="text-xs leading-relaxed text-sky-100/90">
              {clue}
            </p>
          ))}
        </div>

        {feedback?.correct ? (
          <div className="mt-4 space-y-3 rounded-xl border-2 border-emerald-400/60 bg-emerald-950/45 p-4">
            <p className="flex items-center gap-2 font-serif-cn text-base font-bold text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
              破译成功！真相大白！
            </p>
            <p className="whitespace-pre-wrap font-serif-cn text-sm leading-relaxed text-emerald-50">
              {feedback.message}
            </p>
            <Button
              size="lg"
              onClick={handleClose}
              className="w-full gap-2 bg-gradient-to-r from-emerald-400 to-amber-300 font-serif-cn font-bold text-slate-950 hover:brightness-110"
            >
              <Sparkles className="h-4 w-4" />
              收下机缘 · 继续主线
            </Button>
          </div>
        ) : (
          <>
            <div className="mt-4 space-y-2">
              {puzzle.options.map((opt, idx) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePick(idx)}
                  className="w-full rounded-xl border border-amber-400/35 bg-black/45 px-4 py-2.5 text-left text-xs font-medium text-amber-100 transition hover:border-amber-300 hover:bg-amber-500/20 cursor-pointer"
                >
                  <span className="mr-2 font-bold text-amber-300">{['壹', '贰', '叁'][idx] ?? idx + 1} ·</span>
                  {opt.label}
                </button>
              ))}
            </div>

            {feedback && !feedback.correct && (
              <div className="mt-3 rounded-xl border border-rose-400/50 bg-rose-950/50 p-3 text-xs text-rose-200">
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
                {showHint ? '收起星盘点拨' : '星盘点拨'}
              </Button>
              <Button size="sm" variant="outline" onClick={handleClose}>
                <Sparkles className="mr-1 h-3.5 w-3.5" />
                暂退思索
              </Button>
            </div>

            {showHint && (
              <p className="mt-2 rounded-lg border border-amber-400/30 bg-amber-950/30 p-2.5 text-[11px] text-amber-200">
                太素星盘点拨：细核上方线索中的矛盾或相生之理，排除明显违背常理的两项即可锁定真解。
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
