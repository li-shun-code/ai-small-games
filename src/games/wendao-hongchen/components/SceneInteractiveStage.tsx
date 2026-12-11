import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Coins,
  Compass,
  Eye,
  EyeOff,
  Gavel,
  Gift,
  Heart,
  Map,
  MessageCircle,
  ScrollText,
  Send,
  ShoppingBag,
  Sparkles,
  Square,
  Swords,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { sfx } from '@/core/sfx';
import { CHARACTER_DEFS, CHARACTER_LIST, ROMANCE_IDS } from '../data/characters';
import { STORY_ONBOARDING_GUIDES } from '../data/cultivationSystems';
import { COMBAT_ENCOUNTER_LIST, COMBAT_ENCOUNTERS } from '../data/enemies';
import { ITEM_CATALOG, ITEM_LIST } from '../data/items';
import { MAIN_QUEST_STEPS, MAP_SCENE_BY_ID, WORLD_REGION_BY_ID } from '../data/mainQuests';
import { CHARACTER_OUTFITS, resolveStoryOutfit, type OutfitId } from '../data/outfits';
import { REALMS } from '../data/world';
import { evaluateRelationshipStage } from '../engine/relationshipEngine';
import { STORY_PUZZLE_BY_ID, STORY_PUZZLES } from '../engine/storyLoader';
import { useXiuxianStore } from '../store/useXiuxianStore';
import type { CharacterId } from '../types';
import { AlchemyMiniGameModal } from './AlchemyMiniGameModal';
import { CharacterPortrait } from './CharacterPortrait';
import { DebateMiniGameModal } from './DebateMiniGameModal';
import { SecretRealmModal } from './SecretRealmModal';
import { SpiritScanModal } from './SpiritScanModal';
import { StoneGamblingModal } from './StoneGamblingModal';

interface Props {
  onOpenChat: () => void;
}

const SHOP_ITEMS = ITEM_LIST.filter((it) => it.price > 0);
const HEROINE_ASSISTS: CharacterId[] = [...ROMANCE_IDS];

/**
 * 极简电影级仙侠影游舞台（清爽无杂乱人名 + 多轮连贯剧场 + 5大不问凡尘式交互小玩法）
 */
export function SceneInteractiveStage({ onOpenChat }: Props) {
  const save = useXiuxianStore((s) => s.save);
  const activeSceneId = useXiuxianStore((s) => s.activeSceneId);
  const stageDialogue = useXiuxianStore((s) => s.stageDialogue);
  const storyBeatQueue = useXiuxianStore((s) => s.storyBeatQueue);
  const storyBeatIndex = useXiuxianStore((s) => s.storyBeatIndex);
  const storyBeatMode = useXiuxianStore((s) => s.storyBeatMode);
  const replayQuestIndex = useXiuxianStore((s) => s.replayQuestIndex);
  const storyLoading = useXiuxianStore((s) => s.storyLoading);
  const storyStreamingText = useXiuxianStore((s) => s.storyStreamingText);

  const openWorldMap = useXiuxianStore((s) => s.openWorldMap);
  const enterScene = useXiuxianStore((s) => s.enterScene);
  const advanceStoryBeat = useXiuxianStore((s) => s.advanceStoryBeat);
  const pickQuestIntroChoice = useXiuxianStore((s) => s.pickQuestIntroChoice);
  const turnInCurrentQuest = useXiuxianStore((s) => s.turnInCurrentQuest);
  const performSceneAction = useXiuxianStore((s) => s.performSceneAction);
  const buyShopItem = useXiuxianStore((s) => s.buyShopItem);
  const giftItemDirect = useXiuxianStore((s) => s.giftItemDirect);
  const submitStoryAction = useXiuxianStore((s) => s.submitStoryAction);
  const abortStory = useXiuxianStore((s) => s.abortStory);
  const setSelectedChatChar = useXiuxianStore((s) => s.setSelectedChatChar);
  const startCombatEncounter = useXiuxianStore((s) => s.startCombatEncounter);
  const setTournamentOpen = useXiuxianStore((s) => s.setTournamentOpen);
  const setAuctionOpen = useXiuxianStore((s) => s.setAuctionOpen);
  const setCultivationPanelOpen = useXiuxianStore((s) => s.setCultivationPanelOpen);
  const setActivePuzzleId = useXiuxianStore((s) => s.setActivePuzzleId);
  const markGuideSeen = useXiuxianStore((s) => s.markGuideSeen);
  const triggerBreakthrough = useXiuxianStore((s) => s.triggerBreakthrough);
  const setPetPalaceOpen = useXiuxianStore((s) => s.setPetPalaceOpen);
  const setCaveOpen = useXiuxianStore((s) => s.setCaveOpen);
  const dualCultivate = useXiuxianStore((s) => s.dualCultivate);
  const pushToast = useXiuxianStore((s) => s.pushToast);

  const resolveAlchemyMiniGame = useXiuxianStore((s) => s.resolveAlchemyMiniGame);
  const resolveGamblingMiniGame = useXiuxianStore((s) => s.resolveGamblingMiniGame);
  const resolveSpiritScan = useXiuxianStore((s) => s.resolveSpiritScan);
  const resolveSecretRealm = useXiuxianStore((s) => s.resolveSecretRealm);
  const resolveDebateMiniGame = useXiuxianStore((s) => s.resolveDebateMiniGame);

  const [shopOpen, setShopOpen] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [arenaOpen, setArenaOpen] = useState(false);
  const [wildBossOpen, setWildBossOpen] = useState(false);
  const [alchemyOpen, setAlchemyOpen] = useState(false);
  const [gambleOpen, setGambleOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [realmOpen, setRealmOpen] = useState(false);
  const [debateOpen, setDebateOpen] = useState(false);

  const [charMenuOpen, setCharMenuOpen] = useState(false);
  const [freeActionsOpen, setFreeActionsOpen] = useState(false);
  const [hideHud, setHideHud] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [selectedAssists, setSelectedAssists] = useState<CharacterId[]>([
    'shen_yanqiu',
    'jiang_zhiwei',
  ]);
  const [manualOutfits, setManualOutfits] = useState<Partial<Record<string, OutfitId | 'auto'>>>(
    {},
  );

  if (!save || !activeSceneId) return null;

  const scene = MAP_SCENE_BY_ID[activeSceneId];
  const q = save.quest ?? { currentIndex: 0, stage: 'intro' as const };
  const currentQuest = MAIN_QUEST_STEPS[q.currentIndex];
  const choiceQuest = replayQuestIndex !== null ? MAIN_QUEST_STEPS[replayQuestIndex] : currentQuest;

  const isPlayingBeats = storyBeatMode !== 'none' && storyBeatQueue.length > 0;
  const activeBeat = isPlayingBeats ? storyBeatQueue[storyBeatIndex] : null;
  const isAtIntroChoiceStep =
    storyBeatMode === 'intro' &&
    storyBeatQueue.length > 0 &&
    storyBeatIndex === storyBeatQueue.length - 1 &&
    Boolean(replayQuestIndex !== null ? choiceQuest : currentQuest && q.stage === 'intro');

  // 旁白 / 内心独白 / 无人物在场时不显示人物头像，且仅使用贴合当前剧情情绪的静态表情头像
  const shouldShowPortrait =
    !storyLoading &&
    !(
      activeBeat &&
      (activeBeat.hidePortrait ||
        (activeBeat.speakerLabel && /旁白|内心|独白/.test(activeBeat.speakerLabel)))
    );

  const activeCharId: CharacterId = activeBeat
    ? activeBeat.speakerId
    : stageDialogue?.speakerId ?? save.story.activeCharacterId ?? scene.defaultSpeaker;

  const activeCharDef = CHARACTER_DEFS[activeCharId] ?? CHARACTER_DEFS.shen_yanqiu;
  const activeCharRt = save.characters[activeCharId];

  const displayMood = activeBeat
    ? activeBeat.mood
    : stageDialogue?.speakerId === activeCharId
      ? stageDialogue.mood
      : activeCharRt.mood;

  const displaySpeakerName = storyLoading
    ? '天机推演中...'
    : activeBeat
      ? activeBeat.speakerLabel || activeCharDef.name
      : stageDialogue?.speakerName || activeCharDef.name;

  const displayContent = storyLoading
    ? storyStreamingText || '星轨流转，正在推演红尘因果...'
    : activeBeat
      ? activeBeat.text
      : stageDialogue?.content || `你立于${scene.name}，${activeCharDef.name}正看着你。`;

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

  const perks = save.player.destinyPerks ?? [];
  const newsIds = save.activeNewsIds ?? [];
  let discount = save.player.origin === 'humble_rogue' ? 0.8 : 1.0;
  if (perks.includes('perk_merchant_favor')) discount = Math.min(discount, 0.75);
  if (newsIds.includes('news_market_sale')) discount *= 0.85;

  const toggleAssist = (id: CharacterId) => {
    sfx.click();
    setSelectedAssists((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const requireAp = () => {
    if (save.player.ap <= 0) {
      sfx.defeat();
      pushToast('本旬精力已用完！返回大地图点【结旬休整】回满精力并领红颜奇遇飞书！', 'rose');
      return false;
    }
    return true;
  };

  const wildEncounter = scene.wildEncounterId ? COMBAT_ENCOUNTERS[scene.wildEncounterId] : undefined;
  const currentRegion = WORLD_REGION_BY_ID[scene.regionId];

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
    if (actionId === 'fight_wild_boss') {
      sfx.click();
      if (wildEncounter) {
        setWildBossOpen(true);
      } else {
        setArenaOpen(true);
      }
      return;
    }
    if (actionId === 'open_gamble') {
      sfx.click();
      setGambleOpen(true);
      return;
    }
    if (actionId === 'refine_pill') {
      if (!requireAp()) return;
      sfx.click();
      setAlchemyOpen(true);
      return;
    }
    if (actionId === 'investigate_market') {
      if (!requireAp()) return;
      sfx.click();
      setDebateOpen(true);
      return;
    }
    if (actionId === 'open_scan') {
      if (!requireAp()) return;
      sfx.click();
      setScanOpen(true);
      return;
    }
    if (actionId === 'open_secret_realm') {
      if (!requireAp()) return;
      sfx.click();
      setRealmOpen(true);
      return;
    }
    if (actionId === 'open_puzzle') {
      sfx.click();
      const unsolved = STORY_PUZZLES.find(
        (p) => p.sceneId === activeSceneId && !(save.solvedPuzzleIds ?? []).includes(p.id),
      );
      if (unsolved) {
        setActivePuzzleId(unsolved.id);
      } else {
        pushToast('此地古阵机关均已破译。', 'jade');
      }
      return;
    }
    if (actionId === 'open_auction') {
      sfx.click();
      setAuctionOpen(true);
      return;
    }
    if (actionId === 'open_tournament') {
      sfx.click();
      setTournamentOpen(true);
      return;
    }
    if (actionId === 'open_mentorship') {
      sfx.click();
      setCultivationPanelOpen(true);
      return;
    }
    performSceneAction(actionId, activeCharId);
  };

  // 跨地点严禁直接瞬移：必须点开世界舆图亲自御剑前往；人已在目标地点则直接执行行动
  const requiredSceneId = !currentQuest
    ? null
    : q.stage === 'intro'
      ? currentQuest.introScene
      : q.stage === 'turnin'
        ? currentQuest.turnInScene
        : currentQuest.targetScene;
  const needTravelViaMap = Boolean(requiredSceneId && requiredSceneId !== activeSceneId);
  const requiredScene = requiredSceneId ? MAP_SCENE_BY_ID[requiredSceneId] : null;
  const requiredRegion = requiredScene ? WORLD_REGION_BY_ID[requiredScene.regionId] : null;

  const unsolvedQuestPuzzle =
    currentQuest?.puzzleId && !(save.solvedPuzzleIds ?? []).includes(currentQuest.puzzleId)
      ? STORY_PUZZLE_BY_ID[currentQuest.puzzleId]
      : null;

  const realmRuleUnmet = (currentQuest?.completionRules ?? []).find((rule) => {
    if (rule.type === 'minRealm') return save.player.realmIndex < rule.realmIndex;
    if (rule.type === 'minRealmOrStage') {
      return (
        save.player.realmIndex < rule.realmIndex ||
        (save.player.realmIndex === rule.realmIndex && save.player.realmStage < rule.realmStage)
      );
    }
    return false;
  });

  const relationRuleUnmet = (currentQuest?.completionRules ?? []).find(
    (rule) =>
      rule.type === 'minRelationAny' &&
      !ROMANCE_IDS.some((id) => (save.characters[id]?.relation ?? 0) >= rule.value),
  );

  const canBreakthroughNow = save.player.cultivation >= save.player.maxCultivation;

  const activeGuide = STORY_ONBOARDING_GUIDES.find(
    (g) => g.questIndex === q.currentIndex && !(save.player.seenGuides ?? []).includes(g.id),
  );

  const subObjectives: Array<{ id: string; label: string; done: boolean; onClick?: () => void }> = [];
  if (currentQuest && q.stage === 'active') {
    const puzzleDef = currentQuest.puzzleId ? STORY_PUZZLE_BY_ID[currentQuest.puzzleId] : null;
    for (const rule of currentQuest.completionRules ?? []) {
      if (rule.type === 'flag') {
        const done = Boolean(save.worldFlags[rule.key]);
        if (puzzleDef && rule.key === puzzleDef.flagOnSolved) {
          subObjectives.push({
            id: `rule_${rule.key}`,
            label: `破解「${puzzleDef.title}」`,
            done,
            onClick: () => {
              if (needTravelViaMap) openWorldMap(null);
              else {
                sfx.click();
                setActivePuzzleId(puzzleDef.id);
              }
            },
          });
        } else {
          subObjectives.push({
            id: `rule_${rule.key}`,
            label: currentQuest.nextCtaLabel,
            done,
            onClick: () => {
              if (needTravelViaMap) openWorldMap(null);
              else if (currentQuest.highlightAction) handleActionClick(currentQuest.highlightAction);
            },
          });
        }
      } else if (rule.type === 'minRealm') {
        const done = save.player.realmIndex >= rule.realmIndex;
        const realmName = REALMS[rule.realmIndex]?.name ?? '更高境界';
        subObjectives.push({
          id: `rule_realm_${rule.realmIndex}`,
          label: `突破至「${realmName}」`,
          done,
          onClick: () => {
            if (canBreakthroughNow) triggerBreakthrough();
            else performSceneAction('meditate', activeCharId);
          },
        });
      } else if (rule.type === 'minRealmOrStage') {
        const done =
          save.player.realmIndex > rule.realmIndex ||
          (save.player.realmIndex === rule.realmIndex && save.player.realmStage >= rule.realmStage);
        const realmName = REALMS[rule.realmIndex]?.name ?? '炼气期';
        const stageLabel = rule.realmStage === 2 ? '中期' : rule.realmStage === 3 ? '后期' : '初期';
        subObjectives.push({
          id: `rule_stage_${rule.realmIndex}_${rule.realmStage}`,
          label: `修至「${realmName}${stageLabel}」`,
          done,
          onClick: () => {
            if (canBreakthroughNow) triggerBreakthrough();
            else performSceneAction('meditate', activeCharId);
          },
        });
      } else if (rule.type === 'minRelationAny') {
        const done = ROMANCE_IDS.some((id) => (save.characters[id]?.relation ?? 0) >= rule.value);
        subObjectives.push({
          id: `rule_rel_${rule.value}`,
          label: `任意红颜情缘 ≥ ${rule.value}`,
          done,
          onClick: () => handleActionClick('date_chat'),
        });
      }
    }
  }

  const handlePrimaryQuestCta = () => {
    if (!currentQuest || needTravelViaMap) {
      openWorldMap(null);
      return;
    }
    if (q.stage === 'turnin') {
      turnInCurrentQuest();
      return;
    }
    if (q.stage === 'intro') {
      enterScene(currentQuest.introScene);
      return;
    }
    if (unsolvedQuestPuzzle) {
      sfx.click();
      setActivePuzzleId(unsolvedQuestPuzzle.id);
      return;
    }
    if (realmRuleUnmet) {
      if (canBreakthroughNow) triggerBreakthrough();
      else performSceneAction('meditate', activeCharId);
      return;
    }
    if (relationRuleUnmet) {
      handleActionClick('date_chat');
      return;
    }
    if (currentQuest.highlightAction) {
      handleActionClick(currentQuest.highlightAction);
      return;
    }
    openWorldMap(null);
  };

  const primaryCtaText = !currentQuest
    ? '主线已全部通关 · 打开世界舆图自由游历'
    : needTravelViaMap && requiredScene && requiredRegion
      ? q.stage === 'turnin'
        ? `打开世界舆图 · 前往【${requiredRegion.name} · ${requiredScene.name}】交付任务`
        : `打开世界舆图 · 前往【${requiredRegion.name} · ${requiredScene.name}】`
      : q.stage === 'turnin'
        ? `✦ 任务达成！立即交付【${currentQuest.title}】并开启下一幕`
        : q.stage === 'intro'
          ? `❗ 触发本幕剧情【${currentQuest.title}】`
          : unsolvedQuestPuzzle
            ? `✦ 破译机关 · ${unsolvedQuestPuzzle.title}`
            : realmRuleUnmet
              ? canBreakthroughNow
                ? '✦ 灵气已满！立即运转功法突破境界'
                : '打坐吐纳积攒修为（破境前置）'
              : relationRuleUnmet
                ? '当面论道增进红颜情缘'
                : currentQuest.nextCtaLabel;

  const relEval = evaluateRelationshipStage(activeCharId, activeCharRt, save.worldFlags);
  const isNarrationOrSystem =
    storyLoading ||
    Boolean(
      activeBeat &&
        (activeBeat.hidePortrait ||
          (activeBeat.speakerLabel && /旁白|内心|独白/.test(activeBeat.speakerLabel))),
    );

  return (
    <div className="relative z-10 flex flex-1 flex-col justify-between px-3 pb-4 pt-3 sm:px-6 lg:px-10">
      {/* 极简顶部：左上「世界舆图 + 宗门·殿宇坐标」与右上「隐藏界面 + 人物互动菜单」 */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2">
        {!hideHud ? (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => openWorldMap(null)}
              className="gap-1.5 border-[#C5A46D]/45 bg-[#121923]/80 text-[#E8DFCA] backdrop-blur-md hover:border-[#C5A46D] hover:bg-[#24352F]/90"
            >
              <Map className="h-3.5 w-3.5 text-[#C5A46D]" />
              世界舆图
            </Button>
            <button
              type="button"
              onClick={() => openWorldMap(scene.regionId)}
              title="查看本宗门各殿"
              className="rounded-full border border-[#C5A46D]/30 bg-[#121923]/75 px-3 py-1 font-serif-cn text-xs font-semibold text-[#E8DFCA] backdrop-blur-md transition hover:border-[#C5A46D]/80 cursor-pointer"
            >
              {currentRegion.name} · {scene.name}
            </button>
          </div>
        ) : (
          <div />
        )}

        <div className="relative flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              sfx.click();
              setHideHud((v) => !v);
              setCharMenuOpen(false);
            }}
            title={hideHud ? '恢复对话与操作界面' : '隐藏界面，纯粹欣赏立绘与仙境'}
            className="gap-1.5 border-[#C5A46D]/35 bg-[#121923]/80 text-[#E8DFCA] backdrop-blur-md hover:border-[#C5A46D] hover:bg-[#24352F]/90"
          >
            {hideHud ? (
              <>
                <Eye className="h-3.5 w-3.5 text-[#C5A46D]" />
                <span>恢复界面</span>
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5 text-[#C5A46D]/85" />
                <span className="hidden sm:inline">隐藏界面</span>
              </>
            )}
          </Button>

          {!hideHud && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                sfx.click();
                setCharMenuOpen((v) => !v);
              }}
              className="gap-1.5 border-[#C5A46D]/40 bg-[#121923]/80 text-[#E8DFCA] backdrop-blur-md hover:border-[#C5A46D] hover:bg-[#24352F]/90"
            >
              <Heart className="h-3.5 w-3.5 text-[#C5A46D]" />
              <span>{activeCharDef.name}</span>
              <span className="rounded bg-[#24352F] px-1.5 py-0.5 text-[10px] text-[#C5A46D]">
                {relEval.stage.label} {activeCharRt.relation}
              </span>
            </Button>
          )}

          {!hideHud && charMenuOpen && (
            <div className="absolute right-0 top-10 z-50 w-64 space-y-3 rounded-2xl border border-[#C5A46D]/40 bg-[#121923]/96 p-3.5 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-[#C5A46D]/20 pb-2">
                <div>
                  <p className="font-serif-cn text-sm font-bold text-[#E8DFCA]">
                    {activeCharDef.name}
                  </p>
                  <p className="text-[11px] text-[#E8DFCA]/65">{activeCharDef.title}</p>
                </div>
                <Badge
                  variant={activeCharRt.daoCompanion ? 'default' : 'secondary'}
                  className="border-[#C5A46D]/40 bg-[#24352F] text-[#E8DFCA]"
                >
                  {activeCharRt.daoCompanion ? '结契道侣' : `${relEval.stage.label} · ${activeCharRt.relation}`}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setCharMenuOpen(false);
                    setGiftOpen(true);
                  }}
                  className="gap-1 border-[#C5A46D]/35 bg-[#24352F]/60 text-xs text-[#E8DFCA] hover:bg-[#24352F]"
                >
                  <Gift className="h-3.5 w-3.5 text-[#C5A46D]" />
                  赠送礼物
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setCharMenuOpen(false);
                    setSelectedChatChar(activeCharId);
                    onOpenChat();
                  }}
                  className="gap-1 border-[#C5A46D]/35 bg-[#24352F]/60 text-xs text-[#E8DFCA] hover:bg-[#24352F]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#C5A46D]" />
                  当面论道
                </Button>
                {activeCharDef.isRomance && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setCharMenuOpen(false);
                      dualCultivate(activeCharId);
                    }}
                    className="col-span-2 gap-1 border-[#8F4646]/60 bg-[#8F4646]/25 text-xs text-[#E8DFCA] hover:bg-[#8F4646]/45"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" />
                    阴阳双修
                  </Button>
                )}
              </div>

              {charOutfits.length > 1 && (
                <div className="space-y-1">
                  <p className="text-[11px] text-[#E8DFCA]/60">衣橱换装</p>
                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setManualOutfits((m) => ({ ...m, [activeCharDef.id]: 'auto' }))
                      }
                      className={`rounded-md px-2 py-0.5 text-[11px] cursor-pointer ${
                        manualChoice === 'auto'
                          ? 'bg-[#C5A46D] font-bold text-[#121923]'
                          : 'bg-white/10 text-[#E8DFCA]/80'
                      }`}
                    >
                      随剧情
                    </button>
                    {charOutfits.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() =>
                          setManualOutfits((m) => ({ ...m, [activeCharDef.id]: o.id }))
                        }
                        className={`rounded-md px-2 py-0.5 text-[11px] cursor-pointer ${
                          manualChoice === o.id
                            ? 'bg-[#C5A46D] font-bold text-[#121923]'
                            : 'bg-white/10 text-[#E8DFCA]/80'
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {scene.residents.length > 1 && (
                <div className="space-y-1 border-t border-[#C5A46D]/20 pt-2">
                  <p className="text-[11px] text-[#E8DFCA]/60">切换此地同门</p>
                  <div className="flex flex-wrap gap-1.5">
                    {scene.residents.map((cid) => (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => {
                          setCharMenuOpen(false);
                          enterScene(activeSceneId, cid);
                        }}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] cursor-pointer ${
                          cid === activeCharId
                            ? 'bg-[#C5A46D] font-bold text-[#121923]'
                            : 'bg-white/10 text-[#E8DFCA]/85 hover:bg-white/20'
                        }`}
                      >
                        {CHARACTER_DEFS[cid].name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 视觉小说沉浸舞台：大幅全身立绘 + 柔和落地投影，消除贴图悬浮感 */}
      <div className="pointer-events-none relative flex flex-1 items-end justify-center pt-1">
        {shouldShowPortrait && (
          <div className="relative flex w-full max-w-lg items-end justify-center">
            <div
              className="pointer-events-none absolute -bottom-2 h-10 w-64 rounded-full blur-xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(10,14,22,0.82) 0%, rgba(10,14,22,0.35) 55%, transparent 100%)',
              }}
            />
            <CharacterPortrait
              variant="fullbody"
              character={activeCharDef}
              mood={displayMood}
              outfitId={effectiveOutfitId}
              preferExpression={false}
              animateMotion={true}
              showMoodBadge={false}
              showCaption={false}
              className={`relative z-10 mx-auto w-full transition-all duration-500 ${
                hideHud
                  ? 'h-[72dvh] max-h-[760px] max-w-xl sm:h-[80dvh]'
                  : 'h-[50dvh] max-h-[600px] max-w-md sm:h-[60dvh] lg:h-[64dvh]'
              }`}
            />
          </div>
        )}
      </div>

      {/* 底部古典玄墨对话卷轴与引导操作区（hideHud 开启时完全隐藏） */}
      {!hideHud && (
        <div className="relative z-20 mx-auto w-full max-w-4xl space-y-2">
          <div
            onClick={() => {
              if (isPlayingBeats && !isAtIntroChoiceStep) {
                advanceStoryBeat();
              }
            }}
            className={`relative rounded-2xl border border-[#C5A46D]/45 bg-[#121923]/92 p-3.5 shadow-[0_14px_48px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:p-5 ${
              isPlayingBeats && !isAtIntroChoiceStep ? 'cursor-pointer hover:border-[#C5A46D]/85' : ''
            }`}
          >
            {/* 古典金线四角装饰 */}
            <span className="pointer-events-none absolute left-2 top-2 h-2.5 w-2.5 border-l border-t border-[#C5A46D]/55" />
            <span className="pointer-events-none absolute right-2 top-2 h-2.5 w-2.5 border-r border-t border-[#C5A46D]/55" />
            <span className="pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b border-l border-[#C5A46D]/55" />
            <span className="pointer-events-none absolute bottom-2 right-2 h-2.5 w-2.5 border-b border-r border-[#C5A46D]/55" />

            <div className="flex items-start gap-3 sm:gap-4">
              {shouldShowPortrait && (
                <CharacterPortrait
                  character={activeCharDef}
                  mood={displayMood}
                  outfitId={effectiveOutfitId}
                  preferExpression={true}
                  animateMotion={false}
                  showMoodBadge={true}
                  showCaption={false}
                  className="h-14 w-14 shrink-0 rounded-xl border border-[#C5A46D]/45 shadow-lg sm:h-16 sm:w-16"
                />
              )}

              <div className="min-w-0 flex-1">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#C5A46D]/20 pb-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-[#C5A46D]/55 bg-[#24352F]/90 px-2.5 py-0.5 font-serif-cn text-xs font-bold tracking-wider text-[#E8DFCA] sm:px-3 sm:text-sm">
                      {displaySpeakerName}
                    </span>
                    {!isNarrationOrSystem && (
                      <span className="rounded-full border border-[#C5A46D]/30 bg-[#121923] px-2 py-0.5 text-[11px] text-[#C5A46D]">
                        {relEval.stage.label} · 好感 {activeCharRt.relation}
                      </span>
                    )}
                    {replayQuestIndex !== null && (
                      <span className="rounded-full border border-[#C5A46D]/40 bg-[#24352F]/70 px-2 py-0.5 text-[10px] text-[#E8DFCA]">
                        重温第 {replayQuestIndex + 1} 幕
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {!isPlayingBeats && activeGuide && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          sfx.click();
                          setGuideOpen((v) => !v);
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-[#C5A46D]/45 bg-[#24352F]/80 px-2.5 py-0.5 text-[11px] font-medium text-[#E8DFCA] transition hover:border-[#C5A46D] cursor-pointer"
                      >
                        <Compass className="h-3 w-3 text-[#C5A46D]" />
                        <span>{activeGuide.badge}</span>
                        {guideOpen ? (
                          <ChevronUp className="h-3 w-3 text-[#C5A46D]" />
                        ) : (
                          <ChevronDown className="h-3 w-3 text-[#C5A46D]" />
                        )}
                      </button>
                    )}

                    {isPlayingBeats ? (
                      <span className="text-xs text-[#C5A46D]/85">
                        剧情 {storyBeatIndex + 1} / {storyBeatQueue.length}
                      </span>
                    ) : (
                      stageDialogue?.deltaSummary && (
                        <div className="flex flex-wrap gap-1.5">
                          {stageDialogue.deltaSummary.map((d, i) => (
                            <span
                              key={i}
                              className="rounded-full border border-[#C5A46D]/35 bg-[#24352F]/80 px-2 py-0.5 text-[11px] text-[#E8DFCA]"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      )
                    )}
                  </div>
                </div>

                <div className="min-h-[58px] max-h-[145px] overflow-y-auto font-serif-cn text-[15px] leading-7 tracking-wide text-[#E8DFCA] sm:text-[17px] sm:leading-8">
                  <p className="whitespace-pre-wrap">
                    {displayContent}
                    {storyLoading && (
                      <span className="ml-1 inline-block h-4 w-1.5 animate-pulse bg-[#C5A46D] align-middle" />
                    )}
                  </p>
                </div>
              </div>
            </div>

            {isPlayingBeats && !isAtIntroChoiceStep && (
              <div className="mt-3 flex justify-end">
                <Button
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    advanceStoryBeat();
                  }}
                  className="gap-1 border border-[#C5A46D]/70 bg-[#24352F] font-serif-cn font-bold text-[#E8DFCA] hover:bg-[#2f453d]"
                >
                  {storyBeatIndex < storyBeatQueue.length - 1 ? '继续剧情' : '确定'}
                  <ChevronRight className="h-4 w-4 text-[#C5A46D]" />
                </Button>
              </div>
            )}
          </div>

          {/* 1) 主线剧情抉择（纯净古典沉浸选项） */}
          {isAtIntroChoiceStep && choiceQuest ? (
            <div className="flex flex-col gap-2">
              {choiceQuest.introChoices.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => pickQuestIntroChoice(idx)}
                  className="group flex items-center gap-3 rounded-xl border border-[#C5A46D]/40 bg-[#121923]/92 px-4 py-2.5 text-left backdrop-blur-md transition-all hover:border-[#C5A46D] hover:bg-[#24352F]/90 hover:shadow-[0_0_18px_rgba(197,164,109,0.25)] cursor-pointer"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#C5A46D]/60 bg-[#24352F] font-serif-cn text-xs font-bold text-[#C5A46D] transition-colors group-hover:bg-[#C5A46D] group-hover:text-[#121923]">
                    {['壹', '贰', '叁'][idx] ?? idx + 1}
                  </span>
                  <span className="font-serif-cn text-sm leading-relaxed text-[#E8DFCA]">
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>
          ) : !isPlayingBeats ? (
            /* 2) 对话结束后：可折叠问道初引 + 主线进度条 + 古典主线按钮 */
            <div className="space-y-2">
              {activeGuide && guideOpen && (
                <div className="rounded-xl border border-[#C5A46D]/40 bg-[#121923]/95 px-4 py-3 shadow-lg backdrop-blur-md">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded border border-[#C5A46D]/45 bg-[#24352F] px-2 py-0.5 text-[10px] font-bold text-[#C5A46D]">
                        <Compass className="h-3 w-3" />
                        {activeGuide.badge}
                      </span>
                      <span className="font-serif-cn text-sm font-bold text-[#E8DFCA]">
                        {activeGuide.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {activeGuide.actionLabel && activeGuide.actionType && (
                        <button
                          type="button"
                          onClick={() => {
                            sfx.click();
                            if (activeGuide.actionType === 'open_map') openWorldMap(null);
                            else if (activeGuide.actionType === 'open_cultivation') setCultivationPanelOpen(true);
                            else if (activeGuide.actionType === 'open_pet') setPetPalaceOpen(true);
                            else if (activeGuide.actionType === 'open_cave') setCaveOpen(true);
                            else if (activeGuide.actionType === 'open_tournament') setTournamentOpen(true);
                            else if (activeGuide.actionType === 'open_auction') setAuctionOpen(true);
                          }}
                          className="rounded-lg border border-[#C5A46D]/50 bg-[#24352F] px-2.5 py-1 text-[11px] font-bold text-[#E8DFCA] transition hover:border-[#C5A46D] cursor-pointer"
                        >
                          {activeGuide.actionLabel}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          sfx.click();
                          setGuideOpen(false);
                          markGuideSeen(activeGuide.id);
                        }}
                        className="rounded-lg border border-[#C5A46D]/25 bg-white/5 px-2.5 py-1 text-[11px] text-[#E8DFCA]/75 transition hover:bg-white/15 hover:text-[#E8DFCA] cursor-pointer"
                      >
                        已悉心领会
                      </button>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#E8DFCA]/80">{activeGuide.summary}</p>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#C5A46D]">
                    {activeGuide.steps.map((st, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1">
                        <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#24352F] text-[10px] font-bold text-[#C5A46D]">
                          {idx + 1}
                        </span>
                        {st}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {q.stage === 'active' && subObjectives.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#C5A46D]/25 bg-[#121923]/88 px-3 py-1.5 backdrop-blur-md">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C5A46D]">
                    <ScrollText className="h-3.5 w-3.5" />
                    本幕进度：
                  </span>
                  {subObjectives.map((obj) => (
                    <button
                      key={obj.id}
                      type="button"
                      disabled={obj.done}
                      onClick={() => {
                        if (!obj.done && obj.onClick) obj.onClick();
                      }}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] transition ${
                        obj.done
                          ? 'border-[#24352F] bg-[#24352F]/60 text-[#E8DFCA]/55 line-through'
                          : 'border-[#C5A46D]/45 bg-[#24352F]/75 font-semibold text-[#E8DFCA] hover:border-[#C5A46D] cursor-pointer'
                      }`}
                    >
                      <span>{obj.done ? '✓' : '○'}</span>
                      <span>{obj.label}</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  size="lg"
                  onClick={handlePrimaryQuestCta}
                  className={`flex-1 gap-2 border font-serif-cn text-base font-bold shadow-xl transition-all ${
                    q.stage === 'turnin'
                      ? 'border-[#C5A46D] bg-gradient-to-r from-[#8F4646] to-[#a95848] text-[#E8DFCA] shadow-[0_0_24px_rgba(143,70,70,0.45)] hover:brightness-110'
                      : 'border-[#C5A46D]/80 bg-gradient-to-r from-[#24352F] via-[#2c423a] to-[#24352F] text-[#E8DFCA] shadow-[0_0_20px_rgba(197,164,109,0.22)] hover:border-[#C5A46D] hover:brightness-110'
                  }`}
                >
                  {q.stage === 'turnin' ? (
                    <CheckCircle2 className="h-5 w-5 text-[#C5A46D]" />
                  ) : (
                    <Sparkles className="h-5 w-5 text-[#C5A46D]" />
                  )}
                  <span>{primaryCtaText}</span>
                  <ArrowRight className="h-4 w-4 text-[#C5A46D]" />
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => {
                    sfx.click();
                    setFreeActionsOpen((v) => !v);
                  }}
                  className="gap-1.5 border-[#C5A46D]/40 bg-[#121923]/88 text-[#E8DFCA] backdrop-blur-md hover:border-[#C5A46D] hover:bg-[#24352F]/80"
                >
                  <span>本场景玩法</span>
                  {freeActionsOpen ? (
                    <ChevronDown className="h-4 w-4 text-[#C5A46D]" />
                  ) : (
                    <ChevronUp className="h-4 w-4 text-[#C5A46D]" />
                  )}
                </Button>
              </div>

              {freeActionsOpen && (
                <div className="space-y-2 rounded-2xl border border-[#C5A46D]/30 bg-[#121923]/94 p-3 backdrop-blur-xl">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {(activeSceneId === 'battle_arena' || activeSceneId === 'bailian_sword_stage') && (
                      <button
                        type="button"
                        onClick={() => {
                          sfx.click();
                          setTournamentOpen(true);
                        }}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#C5A46D]/45 bg-[#24352F]/70 px-3 py-2 text-left transition hover:border-[#C5A46D] cursor-pointer"
                      >
                        <div>
                          <p className="flex items-center gap-1 font-serif-cn text-xs font-bold text-[#E8DFCA]">
                            <Trophy className="h-3.5 w-3.5 text-[#C5A46D]" />
                            九霄天骄大比
                          </p>
                          <p className="mt-0.5 text-[10px] text-[#E8DFCA]/65">三轮晋级赛 + 赛前押注</p>
                        </div>
                        <span className="shrink-0 rounded-full border border-[#C5A46D]/35 bg-[#121923] px-1.5 py-0.5 text-[10px] text-[#C5A46D]">
                          大比
                        </span>
                      </button>
                    )}
                    {(activeSceneId === 'mirage_treasure_hall' || activeSceneId === 'mirage_market') && (
                      <button
                        type="button"
                        onClick={() => {
                          sfx.click();
                          setAuctionOpen(true);
                        }}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#8F4646]/55 bg-[#8F4646]/25 px-3 py-2 text-left transition hover:border-[#C5A46D] cursor-pointer"
                      >
                        <div>
                          <p className="flex items-center gap-1 font-serif-cn text-xs font-bold text-[#E8DFCA]">
                            <Gavel className="h-3.5 w-3.5 text-[#C5A46D]" />
                            珍宝阁拍卖行
                          </p>
                          <p className="mt-0.5 text-[10px] text-[#E8DFCA]/65">竞拍极品奇珍与核心</p>
                        </div>
                        <span className="shrink-0 rounded-full border border-[#C5A46D]/35 bg-[#121923] px-1.5 py-0.5 text-[10px] text-[#C5A46D]">
                          拍卖
                        </span>
                      </button>
                    )}
                    {scene.actions.map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => handleActionClick(act.id)}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#C5A46D]/25 bg-white/[0.04] px-3 py-2 text-left transition hover:border-[#C5A46D]/80 hover:bg-[#24352F]/70 cursor-pointer"
                      >
                        <div>
                          <p className="font-serif-cn text-xs font-bold text-[#E8DFCA]">
                            {act.label}
                          </p>
                          <p className="mt-0.5 text-[10px] text-[#E8DFCA]/60">{act.desc}</p>
                        </div>
                        <span className="shrink-0 rounded-full border border-[#C5A46D]/25 bg-[#121923] px-1.5 py-0.5 text-[10px] text-[#C5A46D]">
                          {act.apCost > 0 ? (
                            <span className="flex items-center gap-0.5">
                              <Zap className="h-2.5 w-2.5" />-{act.apCost}
                            </span>
                          ) : (
                            '免费'
                          )}
                        </span>
                      </button>
                    ))}
                    {STORY_PUZZLES.filter(
                      (p) => p.sceneId === activeSceneId && !(save.solvedPuzzleIds ?? []).includes(p.id),
                    ).map((puzzle) => (
                      <button
                        key={puzzle.id}
                        type="button"
                        onClick={() => {
                          sfx.click();
                          setActivePuzzleId(puzzle.id);
                        }}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#C5A46D]/45 bg-[#24352F]/60 px-3 py-2 text-left transition hover:border-[#C5A46D] cursor-pointer"
                      >
                        <div>
                          <p className="font-serif-cn text-xs font-bold text-[#E8DFCA]">
                            古阵解密 · {puzzle.title}
                          </p>
                          <p className="mt-0.5 text-[10px] text-[#E8DFCA]/65">推演机关，破阵得机缘</p>
                        </div>
                        <span className="shrink-0 rounded-full border border-[#C5A46D]/35 bg-[#121923] px-1.5 py-0.5 text-[10px] text-[#C5A46D]">
                          解密
                        </span>
                      </button>
                    ))}
                  </div>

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
                      placeholder="自由输入你的仙途对白与行动..."
                      disabled={storyLoading}
                      className="h-8 border-[#C5A46D]/25 bg-black/45 text-xs text-[#E8DFCA] placeholder:text-[#E8DFCA]/45"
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
                        className="gap-1 bg-[#C5A46D] text-[#121923] hover:bg-[#d4b680]"
                      >
                        <Send className="h-3 w-3" />
                        发送
                      </Button>
                    )}
                  </form>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* 5 大《不问凡尘》式高互动小玩法弹窗 */}
      <AlchemyMiniGameModal
        open={alchemyOpen}
        onClose={() => setAlchemyOpen(false)}
        onFinish={(res) => {
          setAlchemyOpen(false);
          resolveAlchemyMiniGame(res);
        }}
      />
      <StoneGamblingModal
        open={gambleOpen}
        spiritStones={save.player.spiritStones}
        onClose={() => setGambleOpen(false)}
        onFinish={(res) => {
          setGambleOpen(false);
          resolveGamblingMiniGame(res);
        }}
      />
      <SpiritScanModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onFinish={(res) => {
          setScanOpen(false);
          resolveSpiritScan(res);
        }}
      />
      <SecretRealmModal
        open={realmOpen}
        playerRealmIndex={save.player.realmIndex}
        hasLuckyPerk={perks.includes('perk_lucky_star')}
        hasArchitectPerk={perks.includes('perk_eloquence')}
        hasRealmNewsBoost={newsIds.includes('news_realm_double')}
        onClose={() => setRealmOpen(false)}
        onFinish={(res) => {
          setRealmOpen(false);
          resolveSecretRealm(res);
        }}
      />
      <DebateMiniGameModal
        open={debateOpen}
        onClose={() => setDebateOpen(false)}
        onFinish={(res) => {
          setDebateOpen(false);
          resolveDebateMiniGame(res);
        }}
      />

      {/* 云崖夜市坊市弹窗 */}
      {shopOpen && (
        <div
          onClick={() => setShopOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-amber-400/45 bg-[#0b101e] p-4 shadow-2xl sm:p-5"
          >
            <div className="mb-4 flex items-center justify-between border-b border-amber-400/20 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-amber-300" />
                <h3 className="font-serif-cn text-lg font-bold text-amber-200">
                  云崖夜市 · 仙家百宝坊市
                </h3>
                {discount < 1 && <Badge variant="jade">折扣 {Math.round(discount * 100)}% 生效中</Badge>}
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
                const alreadyLearned = Boolean(
                  item.unlockRecipeId &&
                    (save.player.unlockedRecipeIds ?? []).includes(item.unlockRecipeId),
                );
                const canAfford = save.player.spiritStones >= price && !alreadyLearned;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between rounded-xl border p-3 ${
                      alreadyLearned
                        ? 'border-emerald-400/35 bg-emerald-950/20'
                        : item.unlockRecipeId
                          ? 'border-amber-400/40 bg-amber-500/10'
                          : 'border-white/15 bg-white/5'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-serif-cn text-sm font-bold text-amber-100">
                          {item.name}
                        </span>
                        {item.unlockRecipeId ? (
                          <Badge variant={alreadyLearned ? 'jade' : 'default'} className="text-[10px]">
                            {alreadyLearned ? '已习得丹方' : '丹方古卷'}
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-[10px]">
                            赠礼 +{item.giftValue}
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-300/85">{item.desc}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-300">{price} 灵石</span>
                      <Button
                        size="sm"
                        disabled={!canAfford}
                        onClick={() => {
                          buyShopItem(item.id);
                          setShopOpen(false);
                        }}
                        className="bg-amber-400 text-slate-950 hover:bg-amber-300"
                      >
                        {alreadyLearned ? '已习得' : item.unlockRecipeId ? '购得研习' : '立即买下'}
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
            className="max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-rose-400/45 bg-[#0b101e] p-4 shadow-2xl sm:p-5"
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
                      <p className="text-sm font-medium text-amber-100">
                        {it.name} <span className="text-xs text-slate-400">×{slot.count}</span>
                        {isFav && (
                          <span className="ml-1.5 rounded bg-rose-500/30 px-1.5 py-0.5 text-[10px] text-rose-200">
                            最爱 +18
                          </span>
                        )}
                      </p>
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

      {/* 演武场：7位红颜自由编队 + 16大阶梯式讨妖悬赏 */}
      {arenaOpen && (
        <div
          onClick={() => setArenaOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88dvh] w-full max-w-4xl flex-col rounded-2xl border border-amber-400/45 bg-[#0b101e] p-4 shadow-2xl sm:p-5"
          >
            <div className="mb-4 flex items-center justify-between border-b border-amber-400/20 pb-3">
              <div className="flex items-center gap-2">
                <Swords className="h-5 w-5 text-amber-300" />
                <h3 className="font-serif-cn text-lg font-bold text-amber-200">
                  演武场 · 自由编队与 16 大讨妖悬赏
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

            <div className="mb-4 rounded-xl border border-sky-400/25 bg-sky-950/25 p-3">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-sky-200">
                <Users className="h-3.5 w-3.5" />
                选择最多 2 位红颜助战（已选 {selectedAssists.length}/2）：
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
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                        }}
                        className="h-6 w-6 rounded-full object-cover object-top"
                      />
                      <span>{def.name}</span>
                      <span className="text-[10px] text-amber-300">好感{rel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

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
                        selectedAssists.length
                          ? selectedAssists
                          : CHARACTER_LIST.slice(0, 2).map((c) => c.id),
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
                      <p className="mt-1 line-clamp-2 text-[11px] text-slate-300/80">
                        {enc.subtitle}
                      </p>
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

      {/* 外域妖地专属：实地迎战盘踞妖兽编队弹窗 */}
      {wildBossOpen && wildEncounter && (
        <div
          onClick={() => setWildBossOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-2xl border-2 border-rose-400/55 bg-[#0b101e] p-4 shadow-[0_0_40px_rgba(244,63,94,0.3)] sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Swords className="h-5 w-5 text-rose-400" />
                <div>
                  <h3 className="font-serif-cn text-lg font-bold text-amber-100">
                    {scene.name} · 迎战【{wildEncounter.title}】
                  </h3>
                  <p className="text-xs text-slate-400">{wildEncounter.subtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWildBossOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-100">
              推荐境界：
              <span className="font-bold text-amber-300">
                {REALMS[Math.min(wildEncounter.recommendedRealm, REALMS.length - 1)].name}期
              </span>
              {' · '}胜出奖励：修为 +{wildEncounter.rewards.cultivation}、灵石 +
              {wildEncounter.rewards.spiritStones}
            </div>

            <div className="mb-4 rounded-xl border border-sky-400/25 bg-sky-950/25 p-3">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-sky-200">
                <Users className="h-3.5 w-3.5" />
                点选最多 2 位同行助战红颜（已选 {selectedAssists.length}/2）：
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
                      className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition cursor-pointer ${
                        picked
                          ? 'border-amber-300 bg-amber-400/20 text-amber-100 shadow'
                          : 'border-white/15 bg-black/40 text-slate-300 hover:border-white/35'
                      }`}
                    >
                      <span>{def.name}</span>
                      <span className="text-[10px] text-amber-300">好感{rel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setWildBossOpen(false)}
                className="border-white/20 bg-white/5 text-slate-200"
              >
                暂避锋芒
              </Button>
              <Button
                size="lg"
                onClick={() => {
                  setWildBossOpen(false);
                  startCombatEncounter(
                    wildEncounter.id,
                    selectedAssists.length
                      ? selectedAssists
                      : CHARACTER_LIST.slice(0, 2).map((c) => c.id),
                  );
                }}
                className="flex-1 gap-2 bg-gradient-to-r from-rose-500 to-amber-400 font-serif-cn font-bold text-slate-950 shadow-lg hover:from-rose-400 hover:to-amber-300"
              >
                <Swords className="h-4 w-4" />
                亮剑出击 · 讨伐妖兽！
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
