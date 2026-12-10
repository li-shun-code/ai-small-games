import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Gift,
  Heart,
  MessageCircle,
  Send,
  ShoppingBag,
  Sparkles,
  Square,
  Swords,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { sfx } from '@/core/sfx';
import { CHARACTER_DEFS, CHARACTER_LIST } from '../data/characters';
import { COMBAT_ENCOUNTER_LIST } from '../data/enemies';
import { ITEM_CATALOG, ITEM_LIST } from '../data/items';
import { MAIN_QUEST_STEPS, MAP_SCENE_BY_ID } from '../data/mainQuests';
import { CHARACTER_OUTFITS, resolveStoryOutfit, type OutfitId } from '../data/outfits';
import { REALMS } from '../data/world';
import { useXiuxianStore } from '../store/useXiuxianStore';
import type { CharacterId } from '../types';
import { CharacterPortrait } from './CharacterPortrait';

interface Props {
  onOpenChat: () => void;
}

const SHOP_ITEMS = ITEM_LIST.filter((it) => it.price > 0);
const HEROINE_ASSISTS: CharacterId[] = [
  'shen_yanqiu',
  'jiang_zhiwei',
  'xie_fuguang',
  'pei_shuying',
  'yun_qingluo',
];

/**
 * 极简全屏仙侠影游互动舞台（2.0）：
 * - 16:9 实拍大场景 + 超大沉浸式无边框真人动态立绘
 * - 自动承接 12 步主线开场剧情（3 风格爆笑选项）、任务目标高亮按钮、交付主线按钮
 * - 内置云崖坊市弹窗、一键赠礼弹窗、1秒战前编队与悬赏挑关弹窗
 */
export function SceneInteractiveStage({ onOpenChat }: Props) {
  const save = useXiuxianStore((s) => s.save);
  const activeSceneId = useXiuxianStore((s) => s.activeSceneId);
  const stageDialogue = useXiuxianStore((s) => s.stageDialogue);
  const storyLoading = useXiuxianStore((s) => s.storyLoading);
  const storyStreamingText = useXiuxianStore((s) => s.storyStreamingText);

  const returnToMap = useXiuxianStore((s) => s.returnToMap);
  const enterScene = useXiuxianStore((s) => s.enterScene);
  const pickQuestIntroChoice = useXiuxianStore((s) => s.pickQuestIntroChoice);
  const turnInCurrentQuest = useXiuxianStore((s) => s.turnInCurrentQuest);
  const performSceneAction = useXiuxianStore((s) => s.performSceneAction);
  const buyShopItem = useXiuxianStore((s) => s.buyShopItem);
  const giftItemDirect = useXiuxianStore((s) => s.giftItemDirect);
  const submitStoryAction = useXiuxianStore((s) => s.submitStoryAction);
  const abortStory = useXiuxianStore((s) => s.abortStory);
  const setSelectedChatChar = useXiuxianStore((s) => s.setSelectedChatChar);
  const startCombatEncounter = useXiuxianStore((s) => s.startCombatEncounter);

  const [shopOpen, setShopOpen] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [arenaOpen, setArenaOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [selectedAssists, setSelectedAssists] = useState<CharacterId[]>(['shen_yanqiu', 'jiang_zhiwei']);
  const [manualOutfits, setManualOutfits] = useState<Partial<Record<string, OutfitId | 'auto'>>>({});

  if (!save || !activeSceneId) return null;

  const scene = MAP_SCENE_BY_ID[activeSceneId];
  const q = save.quest ?? { currentIndex: 0, stage: 'intro' as const };
  const currentQuest = MAIN_QUEST_STEPS[q.currentIndex];

  const isIntroBeatHere = Boolean(
    currentQuest && q.stage === 'intro' && currentQuest.introScene === activeSceneId,
  );
  const isTurnInHere = Boolean(
    currentQuest && q.stage === 'turnin' && currentQuest.turnInScene === activeSceneId,
  );
  const isActiveObjectiveHere = Boolean(
    currentQuest && q.stage === 'active' && currentQuest.targetScene === activeSceneId,
  );

  const activeCharId: CharacterId = isIntroBeatHere
    ? currentQuest.introSpeaker
    : isTurnInHere
      ? currentQuest.turnInSpeaker
      : save.story.activeCharacterId ?? scene.defaultSpeaker;

  const activeCharDef = CHARACTER_DEFS[activeCharId] ?? CHARACTER_DEFS.shen_yanqiu;
  const activeCharRt = save.characters[activeCharId];

  const displayMood = isIntroBeatHere
    ? currentQuest.introMood
    : isTurnInHere
      ? currentQuest.turnInMood
      : stageDialogue?.speakerId === activeCharId
        ? stageDialogue.mood
        : activeCharRt.mood;

  const charOutfits = CHARACTER_OUTFITS[activeCharDef.id] ?? [];
  const manualChoice = manualOutfits[activeCharDef.id] ?? 'auto';
  const effectiveOutfitId: OutfitId =
    manualChoice === 'auto'
      ? resolveStoryOutfit(
          activeCharDef.id,
          scene.locationLabel,
          save.story.chapter,
          activeCharRt.relation,
          activeCharRt.daoCompanion,
        )
      : manualChoice;

  const discount = save.player.origin === 'humble_rogue' ? 0.8 : 1.0;

  const toggleAssist = (id: CharacterId) => {
    sfx.click();
    setSelectedAssists((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleActionClick = (actionId: (typeof scene.actions)[number]['id']) => {
    if (actionId === 'open_shop') {
      sfx.click();
      setShopOpen(true);
      return;
    }
    if (actionId === 'open_arena') {
      sfx.click();
      setArenaOpen(true);
      return;
    }
    performSceneAction(actionId, activeCharId);
  };

  return (
    <div className="relative z-10 flex flex-1 flex-col justify-between px-3 pb-4 pt-3 sm:px-6 lg:px-10">
      {/* 顶部极简导航：返回大地图 + 场景人物切换胶囊 + 快捷衣橱 */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={returnToMap}
            className="gap-1.5 border-amber-400/40 bg-black/60 text-amber-100 backdrop-blur-md hover:bg-amber-500/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            返回宗门地图
          </Button>

          <span className="rounded-full border border-white/15 bg-black/50 px-3 py-1 font-serif-cn text-xs font-bold text-amber-200 backdrop-blur-md">
            {scene.name}
          </span>

          {/* 切换同场景当值人物 */}
          <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/45 p-1 backdrop-blur-md">
            {scene.residents.map((cid) => {
              const def = CHARACTER_DEFS[cid];
              const selected = cid === activeCharId;
              return (
                <button
                  key={cid}
                  type="button"
                  onClick={() => enterScene(activeSceneId, cid)}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs transition cursor-pointer ${
                    selected
                      ? 'bg-amber-400 font-bold text-slate-950'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <span>{def.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 右上：好感胶囊 + 赠礼 + 换装 + 传音 */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={activeCharRt.daoCompanion ? 'default' : 'secondary'} className="gap-1 px-2.5 py-1">
            <Heart className="h-3 w-3 text-rose-400" />
            {activeCharDef.name} {activeCharRt.daoCompanion ? '道侣' : `好感 ${activeCharRt.relation}`}
          </Badge>

          {charOutfits.length > 1 && (
            <div className="flex items-center gap-1 rounded-full border border-amber-400/30 bg-black/55 px-2 py-0.5 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setManualOutfits((m) => ({ ...m, [activeCharDef.id]: 'auto' }))}
                className={`rounded-full px-2 py-0.5 text-[10px] cursor-pointer ${
                  manualChoice === 'auto' ? 'bg-amber-400 font-bold text-slate-950' : 'text-slate-300'
                }`}
              >
                随剧情
              </button>
              {charOutfits.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setManualOutfits((m) => ({ ...m, [activeCharDef.id]: o.id }))}
                  className={`rounded-full px-2 py-0.5 text-[10px] cursor-pointer ${
                    manualChoice === o.id ? 'bg-amber-400 font-bold text-slate-950' : 'text-slate-300'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              sfx.click();
              setGiftOpen(true);
            }}
            className="gap-1 border-rose-400/40 bg-rose-950/45 text-rose-100 hover:bg-rose-900/60"
          >
            <Gift className="h-3.5 w-3.5" />
            赠礼
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSelectedChatChar(activeCharId);
              onOpenChat();
            }}
            className="gap-1 border-sky-400/40 bg-sky-950/45 text-sky-100 hover:bg-sky-900/60"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            传音
          </Button>
        </div>
      </div>

      {/* 中央全屏影游大立绘：居中、大画幅、无厚重边框，底部自然融入对话框 */}
      <div className="pointer-events-none relative mx-auto -mb-6 mt-2 flex flex-1 items-end justify-center">
        <div
          className="absolute bottom-8 h-64 w-64 rounded-full opacity-30 blur-3xl"
          style={{ background: activeCharDef.themeColor }}
        />
        <CharacterPortrait
          character={activeCharDef}
          mood={displayMood}
          outfitId={effectiveOutfitId}
          preferExpression={true}
          animateMotion={true}
          showMoodBadge={true}
          showCaption={false}
          className="animate-float-slow relative z-10 h-[340px] w-[265px] rounded-t-3xl rounded-b-none border-x border-t border-amber-300/35 shadow-[0_12px_50px_rgba(0,0,0,0.8)] sm:h-[430px] sm:w-[335px]"
        />
      </div>

      {/* 底部鎏金 Galgame 对话与行动操作区 */}
      <div className="relative z-20 mx-auto w-full max-w-5xl space-y-2.5">
        {/* 主线完成交付横幅（只要条件满足，亮眼一键交任务！） */}
        {isTurnInHere && currentQuest && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-300 bg-gradient-to-r from-emerald-950/90 via-amber-950/80 to-emerald-950/90 px-5 py-3 shadow-[0_0_30px_rgba(52,211,153,0.45)] backdrop-blur-xl">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-6 w-6 text-emerald-300" />
              <div>
                <p className="font-serif-cn text-sm font-bold text-emerald-200">
                  主线目标已达成：【{currentQuest.title}】
                </p>
                <p className="text-xs text-amber-100/90">
                  奖励：修为 +{currentQuest.rewards.cultivation} · 灵石 +{currentQuest.rewards.spiritStones}
                </p>
              </div>
            </div>
            <Button
              size="lg"
              onClick={turnInCurrentQuest}
              className="animate-pulse gap-1.5 bg-gradient-to-r from-emerald-400 to-amber-300 font-serif-cn font-bold text-slate-950"
            >
              <Sparkles className="h-4 w-4" />
              交付任务 · 推进下一幕！
            </Button>
          </div>
        )}

        {/* 主对话框 */}
        <div className="rounded-2xl border border-amber-400/45 bg-[#090e1b]/90 p-4 shadow-[0_12px_45px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/15 pb-2">
            <div className="flex items-center gap-2">
              <span className="rounded-md border border-amber-300/50 bg-gradient-to-r from-amber-500/25 to-amber-300/10 px-3 py-0.5 font-serif-cn text-sm font-bold text-amber-200">
                {storyLoading
                  ? 'AI 实时飙戏中...'
                  : isIntroBeatHere
                    ? `主线剧情 · ${activeCharDef.name}`
                    : stageDialogue?.speakerName || activeCharDef.name}
              </span>
              {stageDialogue?.playerLine && !isIntroBeatHere && !storyLoading && (
                <span className="hidden max-w-md truncate text-xs text-sky-300/90 sm:inline">
                  ▸ {stageDialogue.playerLine}
                </span>
              )}
            </div>

            {stageDialogue?.deltaSummary && !isIntroBeatHere && !storyLoading && (
              <div className="flex flex-wrap gap-1.5">
                {stageDialogue.deltaSummary.map((d, i) => (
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

          <div className="min-h-[68px] max-h-[145px] overflow-y-auto font-serif-cn text-[15px] leading-7 tracking-wide text-amber-50/95 sm:text-[16px]">
            {storyLoading ? (
              <p className="whitespace-pre-wrap">
                {storyStreamingText || '正在推演穿越爆笑剧情...'}
                <span className="ml-1 inline-block h-4 w-1.5 animate-pulse bg-amber-300 align-middle" />
              </p>
            ) : isIntroBeatHere && currentQuest ? (
              <p className="whitespace-pre-wrap">{currentQuest.introNarrative}</p>
            ) : (
              <p className="whitespace-pre-wrap">
                {stageDialogue?.content || `你立于${scene.name}，${activeCharDef.name}正含笑看着你。`}
              </p>
            )}
          </div>
        </div>

        {/* 若当前处于主线开场剧情 → 显示 3 种爆笑风格选项 */}
        {isIntroBeatHere && currentQuest ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {currentQuest.introChoices.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => pickQuestIntroChoice(idx)}
                className="group flex flex-col gap-1 rounded-xl border border-amber-400/45 bg-[#10182b]/90 px-3.5 py-2.5 text-left backdrop-blur-md transition-all hover:border-amber-300 hover:bg-amber-500/20 hover:shadow-[0_0_20px_rgba(251,191,36,0.28)] cursor-pointer"
              >
                <span
                  className={`w-fit rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    opt.styleTag === '现代整活'
                      ? 'bg-amber-400 text-slate-950'
                      : opt.styleTag === '嘴甜撩人'
                        ? 'bg-rose-400 text-slate-950'
                        : 'bg-sky-400 text-slate-950'
                  }`}
                >
                  {opt.styleTag}
                </span>
                <span className="font-serif-cn text-sm text-amber-50">{opt.label}</span>
              </button>
            ))}
          </div>
        ) : (
          /* 常规模式：清晰直观的场景玩法动作大按钮（主线目标按钮金色高亮！） */
          <div className="space-y-2">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {scene.actions.map((act) => {
                const isHighlighted =
                  isActiveObjectiveHere && currentQuest?.highlightAction === act.id;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => handleActionClick(act.id)}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-left backdrop-blur-md transition-all cursor-pointer ${
                      isHighlighted
                        ? 'animate-pulse border-2 border-amber-300 bg-gradient-to-r from-amber-500/25 to-yellow-400/15 shadow-[0_0_24px_rgba(251,191,36,0.45)]'
                        : 'border-amber-400/30 bg-[#0f172a]/85 hover:border-amber-300 hover:bg-amber-500/15'
                    }`}
                  >
                    <div>
                      <p className="flex items-center gap-1.5 font-serif-cn text-sm font-bold text-amber-100">
                        {isHighlighted && <span className="text-amber-300">★</span>}
                        {act.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-300/85">{act.desc}</p>
                    </div>
                    <span className="shrink-0 rounded-full border border-sky-400/35 bg-sky-950/60 px-2 py-0.5 text-[10px] text-sky-200">
                      {act.apCost > 0 ? (
                        <span className="flex items-center gap-0.5">
                          <Zap className="h-2.5 w-2.5" />-{act.apCost}
                        </span>
                      ) : (
                        '免费'
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 可选 AI 自由飙戏输入框 */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const t = aiInput.trim();
                if (!t || storyLoading) return;
                setAiInput('');
                submitStoryAction(t);
              }}
              className="flex items-center gap-2"
            >
              <Input
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="也可以直接打字吐槽或自由对话（配本地 AI 后体验更炸裂）..."
                disabled={storyLoading}
                className="h-9 border-white/15 bg-black/55 text-xs text-amber-50 placeholder:text-slate-400 backdrop-blur-md"
              />
              {storyLoading ? (
                <Button type="button" size="sm" variant="destructive" onClick={abortStory}>
                  <Square className="h-3.5 w-3.5" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  size="sm"
                  disabled={!aiInput.trim()}
                  className="gap-1 bg-amber-400/90 text-slate-950 hover:bg-amber-300"
                >
                  <Send className="h-3.5 w-3.5" />
                  发送
                </Button>
              )}
            </form>
          </div>
        )}
      </div>

      {/* 云崖夜市坊市弹窗 */}
      {shopOpen && (
        <div
          onClick={() => setShopOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-amber-400/45 bg-[#0b101e] p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-amber-400/20 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-amber-300" />
                <h3 className="font-serif-cn text-lg font-bold text-amber-200">
                  云崖夜市 · 仙侠淘宝坊市
                </h3>
                {discount < 1 && <Badge variant="jade">拼夕夕砍价王 · 全场 8 折</Badge>}
              </div>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-sm font-bold text-amber-300">
                  <Coins className="h-4 w-4" />
                  {save.player.spiritStones}
                </span>
                <button
                  type="button"
                  onClick={() => setShopOpen(false)}
                  className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="grid max-h-[60vh] grid-cols-1 gap-2.5 overflow-y-auto sm:grid-cols-2">
              {SHOP_ITEMS.map((item) => {
                const price = Math.max(10, Math.round(item.price * discount));
                const canAfford = save.player.spiritStones >= price;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-white/15 bg-white/5 p-3"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-serif-cn text-sm font-bold text-amber-100">{item.name}</span>
                        <Badge variant="secondary" className="text-[10px]">
                          赠礼 +{item.giftValue}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-300/85">{item.desc}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-300">{price} 灵石</span>
                      <Button
                        size="sm"
                        disabled={!canAfford}
                        onClick={() => buyShopItem(item.id)}
                        className="bg-amber-400 text-slate-950 hover:bg-amber-300"
                      >
                        立即买下
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 快捷赠礼弹窗 */}
      {giftOpen && (
        <div
          onClick={() => setGiftOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-rose-400/45 bg-[#0b101e] p-5 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
              <h3 className="font-serif-cn text-base font-bold text-rose-200">
                向【{activeCharDef.name}】赠送礼物
              </h3>
              <button
                type="button"
                onClick={() => setGiftOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {save.inventory.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                纳戒空空如也，去云崖夜市买点灵茶或奇珍再送吧！
              </p>
            ) : (
              <div className="space-y-2">
                {save.inventory.map((slot) => {
                  const it = ITEM_CATALOG[slot.itemId];
                  if (!it) return null;
                  const isFav = activeCharDef.favoriteItems.includes(it.id);
                  return (
                    <div
                      key={slot.itemId}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                    >
                      <div>
                        <p className="text-sm font-medium text-amber-100">
                          {it.name} <span className="text-xs text-slate-400">×{slot.count}</span>
                          {isFav && (
                            <span className="ml-1.5 rounded bg-rose-500/30 px-1.5 py-0.5 text-[10px] text-rose-200">
                              最爱 +18
                            </span>
                          )}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          giftItemDirect(activeCharId, it.id);
                          setGiftOpen(false);
                        }}
                        className="bg-rose-400 text-slate-950 hover:bg-rose-300"
                      >
                        赠送
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 演武场：1秒战前编队 + 阶梯式讨妖悬赏挑关弹窗 */}
      {arenaOpen && (
        <div
          onClick={() => setArenaOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full max-w-4xl flex-col rounded-2xl border border-amber-400/45 bg-[#0b101e] p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-amber-400/20 pb-3">
              <div className="flex items-center gap-2">
                <Swords className="h-5 w-5 text-amber-300" />
                <h3 className="font-serif-cn text-lg font-bold text-amber-200">
                  演武场 · 自由编队与讨妖悬赏
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setArenaOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 战前 1 秒编队：挑选 2 位助战红颜 */}
            <div className="mb-4 rounded-xl border border-sky-400/25 bg-sky-950/25 p-3">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-sky-200">
                <Users className="h-3.5 w-3.5" />
                选择最多 2 位红颜助战（已选 {selectedAssists.length}/2，好感越高战力越强）：
              </p>
              <div className="flex flex-wrap gap-2">
                {HEROINE_ASSISTS.map((cid) => {
                  const def = CHARACTER_DEFS[cid];
                  const rel = save.characters[cid]?.relation ?? 0;
                  const picked = selectedAssists.includes(cid);
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => toggleAssist(cid)}
                      className={`flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs transition cursor-pointer ${
                        picked
                          ? 'border-amber-300 bg-amber-400/20 text-amber-100 shadow'
                          : 'border-white/15 bg-black/40 text-slate-300 hover:border-white/35'
                      }`}
                    >
                      <img
                        src={def.portraitUrl}
                        alt={def.name}
                        className="h-6 w-6 rounded-full object-cover object-top"
                      />
                      <span>{def.name}</span>
                      <span className="text-[10px] text-amber-300">好感{rel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 阶梯式讨妖悬赏关卡 */}
            <div className="grid flex-1 grid-cols-1 gap-2.5 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
              {COMBAT_ENCOUNTER_LIST.map((enc) => {
                const isMainTarget = currentQuest?.targetEncounterId === enc.id;
                const isDragon = enc.id === 'celestial_star_dragon';
                const recRealmName = REALMS[Math.min(enc.recommendedRealm, REALMS.length - 1)].name;
                const realmGap = enc.recommendedRealm - save.player.realmIndex;

                return (
                  <button
                    key={enc.id}
                    type="button"
                    onClick={() => {
                      setArenaOpen(false);
                      startCombatEncounter(
                        enc.id,
                        selectedAssists.length ? selectedAssists : CHARACTER_LIST.slice(0, 2).map((c) => c.id),
                      );
                    }}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition cursor-pointer ${
                      isMainTarget
                        ? 'border-2 border-amber-300 bg-amber-500/20 shadow-[0_0_20px_rgba(251,191,36,0.35)]'
                        : isDragon
                          ? 'border-amber-400/60 bg-indigo-950/50 hover:border-amber-300'
                          : 'border-white/15 bg-white/5 hover:border-rose-400/60 hover:bg-rose-500/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-serif-cn text-sm font-bold text-amber-100">
                          {isDragon ? '🐉 ' : '⚔ '}
                          {enc.title}
                        </span>
                        {isMainTarget && (
                          <span className="shrink-0 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                            ★ 主线
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] text-slate-300/80">{enc.subtitle}</p>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 text-[10px]">
                      <span
                        className={
                          realmGap >= 2
                            ? 'font-bold text-rose-400'
                            : realmGap === 1
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                        }
                      >
                        推荐：{recRealmName}期{realmGap >= 2 ? '（高难）' : ''}
                      </span>
                      <span className="text-amber-200">
                        修为+{enc.rewards.cultivation} 灵石+{enc.rewards.spiritStones}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
