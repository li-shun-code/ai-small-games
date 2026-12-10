import { useEffect, useRef, useState } from 'react';
import {
  Compass,
  ScrollText,
  Send,
  Sparkles,
  Square,
  Swords,
  AlertCircle,
  Trophy,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { sfx } from '@/core/sfx';
import { ENDINGS } from '../data/chapters';
import { COMBAT_ENCOUNTER_LIST } from '../data/enemies';
import { useXiuxianStore } from '../store/useXiuxianStore';

const VISIBLE_WINDOW = 30;

export function CenterStoryPanel() {
  const save = useXiuxianStore((s) => s.save);
  const storyStreamingText = useXiuxianStore((s) => s.storyStreamingText);
  const storyLoading = useXiuxianStore((s) => s.storyLoading);
  const storyError = useXiuxianStore((s) => s.storyError);
  const submitStoryAction = useXiuxianStore((s) => s.submitStoryAction);
  const abortStory = useXiuxianStore((s) => s.abortStory);
  const startCombatEncounter = useXiuxianStore((s) => s.startCombatEncounter);
  const resetToSetup = useXiuxianStore((s) => s.resetToSetup);

  const [customInput, setCustomInput] = useState('');
  const [showAllLogs, setShowAllLogs] = useState(false);
  const [combatPickerOpen, setCombatPickerOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const logs = save?.story.logs ?? [];
  const visibleLogs = showAllLogs ? logs : logs.slice(-VISIBLE_WINDOW);
  const hiddenCount = Math.max(0, logs.length - visibleLogs.length);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [logs.length, storyStreamingText]);

  if (!save) return null;

  const ending = save.story.endingId ? ENDINGS[save.story.endingId] : null;

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim() || storyLoading) return;
    const text = customInput;
    setCustomInput('');
    submitStoryAction(text);
  };

  return (
    <section className="flex h-full min-h-[540px] flex-col rounded-xl border border-border/80 bg-card/85">
      {/* 书卷顶栏 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <ScrollText className="h-4 w-4 text-primary" />
          <span className="font-serif-cn text-sm font-semibold text-foreground">问道书卷</span>
          <Badge variant="secondary" className="text-[11px]">
            第 {save.meta.turnCount} 回合 · {save.story.location}
          </Badge>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            className="h-7 gap-1 text-xs text-amber-300 border-amber-500/35 hover:bg-amber-500/15"
            onClick={() => {
              sfx.click();
              setCombatPickerOpen((v) => !v);
            }}
          >
            <Swords className="h-3.5 w-3.5" />
            演武 / 秘境斗法
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 gap-1 text-xs"
            disabled={storyLoading}
            onClick={() => submitStoryAction('回洞府静心吐纳，梳理太素星脉修为')}
          >
            <Compass className="h-3.5 w-3.5 text-emerald-300" />
            打坐吐纳
          </Button>
        </div>
      </div>

      {/* 演武 / 秘境战斗快速挑战条 */}
      {combatPickerOpen && (
        <div className="border-b border-amber-500/25 bg-amber-950/20 px-4 py-2.5">
          <p className="mb-2 text-xs font-medium text-amber-200">
            选择阴阳师式回合制试炼（将自动携带关系 ≥ 10 的最高好感伙伴助战）：
          </p>
          <div className="flex flex-wrap gap-2">
            {COMBAT_ENCOUNTER_LIST.map((enc) => (
              <Button
                key={enc.id}
                size="sm"
                variant="secondary"
                className="h-7 text-xs"
                onClick={() => {
                  setCombatPickerOpen(false);
                  startCombatEncounter(enc.id);
                }}
              >
                <Swords className="h-3 w-3 text-amber-300" />
                {enc.title}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* 剧情书卷滚动流（默认仅渲染最近 30 条防卡顿） */}
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {hiddenCount > 0 && (
          <div className="text-center">
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground"
              onClick={() => setShowAllLogs(true)}
            >
              展开更早的 {hiddenCount} 回合前情书卷
            </Button>
          </div>
        )}

        {visibleLogs.map((entry) => (
          <article
            key={entry.id}
            className="rounded-xl border border-border/60 bg-background/45 p-4 transition-colors"
          >
            {entry.playerAction && (
              <div className="mb-2.5 flex items-center gap-2 text-xs text-amber-300/90">
                <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px]">你的抉择</span>
                <span>{entry.playerAction}</span>
              </div>
            )}
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-serif-cn font-semibold text-primary">
                {entry.speakerName || '旁白'}
              </span>
              <span className="text-[10px] text-muted-foreground">{entry.location}</span>
            </div>
            <p className="whitespace-pre-wrap font-serif-cn text-[15px] leading-7 text-foreground/95">
              {entry.content}
            </p>
            {entry.deltaSummary && entry.deltaSummary.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-border/40 pt-2">
                {entry.deltaSummary.map((d, i) => (
                  <Badge key={i} variant="secondary" className="text-[10px] text-amber-200/90">
                    {d}
                  </Badge>
                ))}
              </div>
            )}
          </article>
        ))}

        {storyLoading && (
          <article className="rounded-xl border border-primary/40 bg-primary/5 p-4">
            <div className="mb-1.5 flex items-center justify-between text-xs text-primary">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 animate-spin" />
                星轨推演中...
              </span>
              <button
                type="button"
                onClick={abortStory}
                className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-red-300 cursor-pointer"
              >
                <Square className="h-3 w-3" />
                停止
              </button>
            </div>
            <p className="whitespace-pre-wrap font-serif-cn text-[15px] leading-7 text-foreground/90">
              {storyStreamingText || '云海翻涌，因果正随你的抉择流转……'}
            </p>
          </article>
        )}

        {storyError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{storyError}</span>
          </div>
        )}

        {ending && (
          <div className="rounded-xl border-2 border-primary/60 bg-gradient-to-br from-amber-950/40 via-card to-indigo-950/40 p-5 text-center space-y-3">
            <Trophy className="mx-auto h-8 w-8 text-primary" />
            <p className="text-xs text-amber-300">{ending.subtitle}</p>
            <h3 className="font-serif-cn text-2xl font-bold text-primary">{ending.title}</h3>
            <p className="mx-auto max-w-lg font-serif-cn text-sm leading-7 text-foreground/90">
              {ending.epilogue}
            </p>
            <Button onClick={resetToSetup} className="mt-2">
              开启新周目探索其他感情线
            </Button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* 底部：推荐选项 + 自由作答输入框 */}
      {!ending && (
        <div className="border-t border-border/70 bg-background/50 p-3 space-y-2.5">
          <div className="flex flex-wrap gap-2">
            {save.story.pendingChoices.map((choice, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                disabled={storyLoading}
                onClick={() => submitStoryAction(choice)}
                className="h-auto whitespace-normal py-1.5 text-left text-xs leading-snug hover:border-primary/60 hover:bg-primary/10"
              >
                <span className="mr-1 text-primary">{idx + 1}.</span>
                {choice}
              </Button>
            ))}
          </div>

          <form onSubmit={handleCustomSubmit} className="flex gap-2">
            <Input
              value={customInput}
              disabled={storyLoading}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="自由作答：输入你的话术、计谋、表白或行动，AI 将据此改写剧情走向..."
              className="flex-1 text-xs"
            />
            <Button type="submit" size="sm" disabled={storyLoading || !customInput.trim()} className="gap-1.5">
              <Send className="h-3.5 w-3.5" />
              行动
            </Button>
          </form>
        </div>
      )}
    </section>
  );
}
