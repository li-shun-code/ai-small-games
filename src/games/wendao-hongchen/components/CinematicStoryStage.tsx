import { useState } from 'react';
import {
  BookOpen,
  Compass,
  Heart,
  ImagePlus,
  MessageCircle,
  Send,
  Sparkles,
  Square,
  Swords,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { sfx } from '@/core/sfx';
import { CHAPTERS } from '../data/chapters';
import { CHARACTER_DEFS } from '../data/characters';
import { COMBAT_ENCOUNTERS } from '../data/enemies';
import { CHARACTER_OUTFITS, resolveStoryOutfit, type OutfitId } from '../data/outfits';
import { useXiuxianStore } from '../store/useXiuxianStore';
import { CharacterPortrait } from './CharacterPortrait';

function getRelationLabel(rel: number): string {
  if (rel <= -60) return '不共戴天';
  if (rel <= -20) return '心存芥蒂';
  if (rel < 20) return '萍水相逢';
  if (rel < 50) return '志同道合';
  if (rel < 80) return '情愫暗生';
  return '生死相托';
}

interface Props {
  onOpenRoster: () => void;
  onOpenChat: () => void;
  onOpenStudio: () => void;
}

const CHOICE_NUMERALS = ['壹', '贰', '叁', '肆'];

/**
 * 商业级全屏沉浸式仙侠影游舞台（替代后台三栏卡片）：
 * 景深星海舞台 + 大尺寸角色立绘 + 底部鎏金 Galgame 对话框 + 玉简抉择条
 */
export function CinematicStoryStage({ onOpenRoster, onOpenChat, onOpenStudio }: Props) {
  const save = useXiuxianStore((s) => s.save);
  const storyLoading = useXiuxianStore((s) => s.storyLoading);
  const storyStreamingText = useXiuxianStore((s) => s.storyStreamingText);
  const storyError = useXiuxianStore((s) => s.storyError);
  const submitStoryAction = useXiuxianStore((s) => s.submitStoryAction);
  const abortStory = useXiuxianStore((s) => s.abortStory);
  const setSelectedChatChar = useXiuxianStore((s) => s.setSelectedChatChar);
  const startCombatEncounter = useXiuxianStore((s) => s.startCombatEncounter);

  const [customInput, setCustomInput] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [arenaOpen, setArenaOpen] = useState(false);
  const [animateMotion, setAnimateMotion] = useState(true);
  const [manualOutfits, setManualOutfits] = useState<Partial<Record<string, OutfitId | 'auto'>>>({});

  if (!save) return null;

  const { story } = save;
  const activeCharDef = CHARACTER_DEFS[story.activeCharacterId] ?? CHARACTER_DEFS.shen_yanqiu;
  const activeCharRt = save.characters[activeCharDef.id];
  const relLabel = getRelationLabel(activeCharRt.relation);
  const chapter = CHAPTERS.find((c) => c.chapter === story.chapter) ?? CHAPTERS[0];
  const latestLog = story.logs[story.logs.length - 1];

  const charOutfits = CHARACTER_OUTFITS[activeCharDef.id] ?? [];
  const manualChoice = manualOutfits[activeCharDef.id] ?? 'auto';
  const effectiveOutfitId: OutfitId =
    manualChoice === 'auto'
      ? resolveStoryOutfit(
          activeCharDef.id,
          story.location,
          story.chapter,
          activeCharRt.relation,
          activeCharRt.daoCompanion,
        )
      : manualChoice;

  const handleSubmit = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || storyLoading) return;
    setCustomInput('');
    submitStoryAction(trimmed);
  };

  return (
    <div className="relative z-10 flex flex-1 flex-col justify-between px-3 pb-4 pt-3 sm:px-6 lg:px-10">
      {/* 舞台顶部浮层：左为地标章节印章，右为讨妖演武/回看快捷入口 */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 rounded-full border border-amber-400/30 bg-black/50 px-4 py-1.5 backdrop-blur-md">
          <Compass className="h-4 w-4 text-amber-300" />
          <span className="font-serif-cn text-sm font-bold tracking-wider text-amber-100">
            {story.location}
          </span>
          <span className="text-amber-400/40">|</span>
          <span className="text-xs text-amber-200/80">{chapter.title}</span>
          <span className="hidden text-xs text-slate-400 sm:inline">· 第 {save.meta.turnCount} 回合</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 border-rose-400/40 bg-rose-950/45 text-rose-200 hover:bg-rose-900/60"
            onClick={() => {
              sfx.click();
              setArenaOpen((v) => !v);
            }}
          >
            <Swords className="h-3.5 w-3.5" />
            讨妖演武（含太古真龙）
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 border-amber-400/30 bg-black/50 text-amber-100 hover:bg-amber-500/15"
            onClick={() => {
              sfx.click();
              setHistoryOpen(true);
            }}
          >
            <BookOpen className="h-3.5 w-3.5" />
            历练回看 ({story.logs.length})
          </Button>
        </div>
      </div>

      {/* 讨妖演武快速挑战浮层 */}
      {arenaOpen && (
        <div className="mx-auto mt-2 w-full max-w-6xl rounded-2xl border border-rose-400/35 bg-[#0b1020]/95 p-3.5 shadow-2xl backdrop-blur-lg">
          <div className="mb-2.5 flex items-center justify-between">
            <p className="font-serif-cn text-sm font-bold text-rose-200">
              选择妖怪、宗门劲敌或太古真龙立即开启阴阳师式斗法：
            </p>
            <button
              type="button"
              onClick={() => setArenaOpen(false)}
              className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {Object.values(COMBAT_ENCOUNTERS).map((enc) => {
              const isDragon = enc.id === 'celestial_star_dragon';
              return (
                <button
                  key={enc.id}
                  type="button"
                  onClick={() => {
                    setArenaOpen(false);
                    startCombatEncounter(enc.id);
                  }}
                  className={`rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                    isDragon
                      ? 'border-amber-400/75 bg-gradient-to-r from-amber-500/20 to-indigo-950/70 hover:border-amber-300'
                      : 'border-white/15 bg-white/5 hover:border-rose-400/60 hover:bg-rose-500/10'
                  }`}
                >
                  <p className="truncate font-serif-cn text-sm font-bold text-amber-100">
                    {isDragon ? '🐉 ' : '⚔ '}
                    {enc.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">{enc.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 中景核心舞台：大尺寸立绘人物 + 侧面羁绊交互悬浮卡 */}
      <div className="relative mx-auto my-3 flex w-full max-w-6xl flex-1 flex-col items-center justify-center md:flex-row md:items-end md:justify-center md:gap-8">
        {/* 人物主立绘舞台 */}
        <div className="relative flex flex-col items-center">
          {/* 角色脚底/背后灵辉光晕 */}
          <div
            className="pointer-events-none absolute -inset-4 rounded-full opacity-35 blur-3xl"
            style={{ background: activeCharDef.themeColor }}
          />
          <CharacterPortrait
            character={activeCharDef}
            mood={activeCharRt.mood}
            outfitId={effectiveOutfitId}
            preferExpression={true}
            animateMotion={animateMotion}
            showMoodBadge={true}
            showCaption={true}
            className="animate-float-slow relative z-10 h-[310px] w-[240px] shadow-[0_20px_60px_rgba(0,0,0,0.75)] ring-1 ring-amber-300/35 sm:h-[385px] sm:w-[295px]"
          />
        </div>

        {/* 右侧半透明人物羁绊、衣橱换装与动态微演卡片 */}
        <div className="mt-3 flex w-full max-w-xs flex-col gap-2.5 rounded-2xl border border-amber-400/25 bg-black/55 p-4 backdrop-blur-md md:mb-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-serif-cn text-lg font-bold text-amber-100">
                {activeCharDef.name}
              </p>
              <p className="text-xs text-amber-200/75">{activeCharDef.sect}</p>
            </div>
            <Badge
              variant={activeCharRt.daoCompanion ? 'default' : 'secondary'}
              className="gap-1"
            >
              <Heart className="h-3 w-3" />
              {activeCharRt.daoCompanion ? '道侣' : relLabel} ({activeCharRt.relation})
            </Badge>
          </div>

          <p className="line-clamp-2 text-xs leading-relaxed text-slate-300/90">
            印象：{activeCharRt.impressionSummary}
          </p>

          {/* 剧情换装衣橱 + 动态微演开关 */}
          <div className="space-y-1.5 rounded-xl border border-amber-400/20 bg-white/5 p-2">
            <div className="flex items-center justify-between text-[11px] text-amber-200/85">
              <span>{charOutfits.length > 1 ? '衣橱换装（可随剧情自动）' : '立绘动态微演'}</span>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setAnimateMotion((v) => !v);
                }}
                className={`rounded-full px-2 py-0.5 text-[10px] transition cursor-pointer ${
                  animateMotion
                    ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                    : 'bg-white/10 text-slate-300'
                }`}
              >
                {animateMotion ? '✦ 动态微演开' : '静态立绘'}
              </button>
            </div>
            {charOutfits.length > 1 && (
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setManualOutfits((m) => ({ ...m, [activeCharDef.id]: 'auto' }));
                  }}
                  className={`rounded-md px-2 py-0.5 text-[11px] cursor-pointer ${
                    manualChoice === 'auto'
                      ? 'bg-amber-400 font-bold text-slate-950'
                      : 'bg-black/40 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  随剧情
                </button>
                {charOutfits.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    title={o.storyTrigger}
                    onClick={() => {
                      sfx.click();
                      setManualOutfits((m) => ({ ...m, [activeCharDef.id]: o.id }));
                    }}
                    className={`rounded-md px-2 py-0.5 text-[11px] cursor-pointer ${
                      manualChoice === o.id
                        ? 'bg-amber-400 font-bold text-slate-950'
                        : 'bg-black/40 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <Button
              size="sm"
              className="gap-1.5 bg-amber-500/90 text-slate-950 hover:bg-amber-400"
              onClick={() => {
                setSelectedChatChar(activeCharDef.id);
                onOpenChat();
              }}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              当面论道
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-amber-400/35 bg-white/5 text-amber-100 hover:bg-amber-500/15"
              onClick={onOpenRoster}
            >
              <Sparkles className="h-3.5 w-3.5" />
              切换人物
            </Button>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.click();
              onOpenStudio();
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-amber-400/35 bg-amber-500/8 py-1.5 text-[11px] text-amber-200/90 transition hover:border-amber-300 hover:bg-amber-500/15 cursor-pointer"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            导入真人剧照 / 表情动图 / 换装
          </button>
        </div>
      </div>

      {/* 底部经典 Galgame / 仙侠影游鎏金对话框 + 玉简抉择区 */}
      <div className="mx-auto w-full max-w-5xl space-y-2.5">
        {/* 对话主框 */}
        <div className="relative rounded-2xl border border-amber-400/40 bg-[#0b101e]/88 p-4 shadow-[0_12px_45px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-5">
          {/* 顶部说话人名牌印章 + 数值反馈 */}
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/15 pb-2">
            <div className="flex items-center gap-2.5">
              <span className="rounded-md border border-amber-300/50 bg-gradient-to-r from-amber-500/25 to-amber-300/10 px-3 py-0.5 font-serif-cn text-sm font-bold tracking-wider text-amber-200">
                {storyLoading ? '星轨推演中...' : latestLog?.speakerName || activeCharDef.name}
              </span>
              {latestLog?.playerAction && !storyLoading && (
                <span className="hidden max-w-md truncate text-xs text-slate-400 sm:inline">
                  你抉择：「{latestLog.playerAction}」
                </span>
              )}
            </div>
            {latestLog?.deltaSummary && latestLog.deltaSummary.length > 0 && !storyLoading && (
              <div className="flex flex-wrap gap-1.5">
                {latestLog.deltaSummary.map((d, i) => (
                  <span
                    key={i}
                    className="rounded-full border border-emerald-400/35 bg-emerald-950/60 px-2 py-0.5 text-[11px] text-emerald-200"
                  >
                    {d}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 电影字幕级大字正文 */}
          <div className="min-h-[84px] max-h-[175px] overflow-y-auto pr-1 font-serif-cn text-[16px] leading-8 tracking-wide text-amber-50/95">
            {storyLoading ? (
              storyStreamingText ? (
                <p className="whitespace-pre-wrap">
                  {storyStreamingText}
                  <span className="ml-1 inline-block h-4 w-1.5 animate-pulse bg-amber-300 align-middle" />
                </p>
              ) : (
                <p className="flex items-center gap-2 text-amber-200/80">
                  <Sparkles className="h-4 w-4 animate-spin" />
                  天机星盘正在运转，推演红尘因果...
                </p>
              )
            ) : (
              <p className="whitespace-pre-wrap">{latestLog?.content}</p>
            )}
          </div>

          {storyError && (
            <p className="mt-2 rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-1.5 text-xs text-rose-200">
              {storyError}
            </p>
          )}
        </div>

        {/* 鎏金玉简抉择按钮 */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {story.pendingChoices.map((choice, idx) => (
            <button
              key={idx}
              type="button"
              disabled={storyLoading}
              onClick={() => handleSubmit(choice)}
              className="group flex items-center gap-2.5 rounded-xl border border-amber-400/35 bg-[#10182b]/85 px-3.5 py-2.5 text-left backdrop-blur-md transition-all hover:border-amber-300 hover:bg-amber-500/18 hover:shadow-[0_0_20px_rgba(251,191,36,0.22)] disabled:opacity-45 cursor-pointer"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-amber-300/60 bg-amber-500/15 font-serif-cn text-xs font-bold text-amber-200 group-hover:bg-amber-400 group-hover:text-slate-950">
                {CHOICE_NUMERALS[idx] ?? idx + 1}
              </span>
              <span className="line-clamp-2 font-serif-cn text-sm text-amber-50/95">
                {choice}
              </span>
            </button>
          ))}
        </div>

        {/* 自由输入抉择栏 */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(customInput);
          }}
          className="flex items-center gap-2"
        >
          <Input
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="或直接输入你的行动与台词，AI 将据此改写剧情走向与人物好感..."
            disabled={storyLoading}
            className="h-10 border-amber-400/30 bg-black/60 text-sm text-amber-50 placeholder:text-slate-400 backdrop-blur-md"
          />
          {storyLoading ? (
            <Button type="button" variant="destructive" onClick={abortStory} className="gap-1.5">
              <Square className="h-3.5 w-3.5" />
              中止
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={!customInput.trim()}
              className="gap-1.5 bg-gradient-to-r from-amber-500 to-amber-300 font-serif-cn font-bold text-slate-950 hover:from-amber-400 hover:to-amber-200"
            >
              <Send className="h-4 w-4" />
              落子
            </Button>
          )}
        </form>
      </div>

      {/* 历练剧情回看抽屉 */}
      {historyOpen && (
        <div
          onClick={() => setHistoryOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col border-l border-amber-400/30 bg-[#0b101e]/98 p-5 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between border-b border-amber-400/20 pb-3">
              <h3 className="font-serif-cn text-lg font-bold text-amber-200">
                红尘历练卷宗（共 {story.logs.length} 幕）
              </h3>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto pr-1">
              {story.logs.slice(-30).map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-amber-400/15 bg-white/5 p-3.5"
                >
                  <div className="mb-1 flex items-center justify-between text-xs text-amber-200/80">
                    <span className="font-serif-cn font-semibold">{log.speakerName}</span>
                    <span>第 {log.turn} 回合 · {log.location}</span>
                  </div>
                  {log.playerAction && (
                    <p className="mb-1.5 text-xs text-sky-300">▸ 你选择：{log.playerAction}</p>
                  )}
                  <p className="font-serif-cn text-sm leading-relaxed text-slate-200">
                    {log.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
