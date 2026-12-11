import { useEffect, useRef, useState } from 'react';
import { Mail, Maximize2, RotateCw, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { CHAPTERS } from './data/chapters';
import { CHARACTER_DEFS } from './data/characters';
import { getRealmDisplay } from './data/world';
import { AuctionHouseModal } from './components/AuctionHouseModal';
import { BreakthroughTribulationModal } from './components/BreakthroughTribulationModal';
import { CaveAndArtifactModal } from './components/CaveAndArtifactModal';
import { CeremonyOverlay, type CeremonyEvent } from './components/CeremonyOverlay';
import { CharacterSetupModal } from './components/CharacterSetupModal';
import { CultivationSystemModal } from './components/CultivationSystemModal';
import { DevDebugDrawer } from './components/DevDebugDrawer';
import { DualCultivationModal } from './components/DualCultivationModal';
import { EndingOverlayModal } from './components/EndingOverlayModal';
import { LeftCharacterPanel } from './components/LeftCharacterPanel';
import { OnmyojiCombatModal } from './components/OnmyojiCombatModal';
import { PetPalaceModal } from './components/PetPalaceModal';
import { PortraitStudioDialog } from './components/PortraitStudioDialog';
import { RightChatPanel } from './components/RightChatPanel';
import { SaveLoadDialog } from './components/SaveLoadDialog';
import { SceneCanvasBackdrop } from './components/SceneCanvasBackdrop';
import { SceneInteractiveStage } from './components/SceneInteractiveStage';
import { SectWorldMap } from './components/SectWorldMap';
import { ShuraEventModal } from './components/ShuraEventModal';
import { StoryFlowDialog } from './components/StoryFlowDialog';
import { StoryPuzzleModal } from './components/StoryPuzzleModal';
import { TopStatusBar } from './components/TopStatusBar';
import { TournamentModal } from './components/TournamentModal';
import { VideoCutsceneOverlay } from './components/VideoCutsceneOverlay';
import { PhaserStageCanvas } from './engine/PhaserStageCanvas';
import { usePortraitStore } from './store/usePortraitStore';
import { useXiuxianStore } from './store/useXiuxianStore';

export default function WendaoGamePage() {
  const save = useXiuxianStore((s) => s.save);
  const activeSceneId = useXiuxianStore((s) => s.activeSceneId);
  const activeLetter = useXiuxianStore((s) => s.activeLetter);
  const activeEndingId = useXiuxianStore((s) => s.activeEndingId);
  const activeCutsceneId = useXiuxianStore((s) => s.activeCutsceneId);
  const activeShuraPair = useXiuxianStore((s) => s.activeShuraPair);

  const tribulationOpen = useXiuxianStore((s) => s.tribulationOpen);
  const petPalaceOpen = useXiuxianStore((s) => s.petPalaceOpen);
  const caveOpen = useXiuxianStore((s) => s.caveOpen);
  const tournamentOpen = useXiuxianStore((s) => s.tournamentOpen);
  const auctionOpen = useXiuxianStore((s) => s.auctionOpen);
  const activeRandomEncounter = useXiuxianStore((s) => s.activeRandomEncounter);

  const dismissLetter = useXiuxianStore((s) => s.dismissLetter);
  const dismissEnding = useXiuxianStore((s) => s.dismissEnding);
  const dismissCutscene = useXiuxianStore((s) => s.dismissCutscene);
  const resolveShuraEvent = useXiuxianStore((s) => s.resolveShuraEvent);
  const replayFromQuestNode = useXiuxianStore((s) => s.replayFromQuestNode);
  const setPetPalaceOpen = useXiuxianStore((s) => s.setPetPalaceOpen);
  const setCaveOpen = useXiuxianStore((s) => s.setCaveOpen);
  const setTournamentOpen = useXiuxianStore((s) => s.setTournamentOpen);
  const setAuctionOpen = useXiuxianStore((s) => s.setAuctionOpen);
  const completeTribulationBreakthrough = useXiuxianStore((s) => s.completeTribulationBreakthrough);
  const unlockPet = useXiuxianStore((s) => s.unlockPet);
  const setActivePet = useXiuxianStore((s) => s.setActivePet);
  const feedPet = useXiuxianStore((s) => s.feedPet);
  const upgradeCaveFacility = useXiuxianStore((s) => s.upgradeCaveFacility);
  const upgradeArtifact = useXiuxianStore((s) => s.upgradeArtifact);
  const toggleArtifactCore = useXiuxianStore((s) => s.toggleArtifactCore);
  const promoteSectRank = useXiuxianStore((s) => s.promoteSectRank);
  const dualCultivate = useXiuxianStore((s) => s.dualCultivate);
  const startTournamentRoundBattle = useXiuxianStore((s) => s.startTournamentRoundBattle);
  const winAuctionLot = useXiuxianStore((s) => s.winAuctionLot);
  const resolveAuctionAmbush = useXiuxianStore((s) => s.resolveAuctionAmbush);
  const resolveRandomEncounter = useXiuxianStore((s) => s.resolveRandomEncounter);
  const dismissRandomEncounter = useXiuxianStore((s) => s.dismissRandomEncounter);
  const autoResumeSave = useXiuxianStore((s) => s.autoResumeSave);
  const persistCurrentSaveSync = useXiuxianStore((s) => s.persistCurrentSaveSync);
  const toast = useXiuxianStore((s) => s.toast);
  const loadCustomPortraits = usePortraitStore((s) => s.loadCustomPortraits);

  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [rosterDrawerOpen, setRosterDrawerOpen] = useState(false);
  const [rosterTab, setRosterTab] = useState<'people' | 'bag' | 'facts'>('people');
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [storyFlowOpen, setStoryFlowOpen] = useState(false);
  const [ceremony, setCeremony] = useState<CeremonyEvent | null>(null);
  const [dismissPortraitTip, setDismissPortraitTip] = useState(false);

  const prevRealmRef = useRef<string | null>(null);
  const prevChapterRef = useRef<number | null>(null);
  const prevDaoCountRef = useRef<number | null>(null);

  useEffect(() => {
    loadCustomPortraits();
    void autoResumeSave();
    const flushSave = () => persistCurrentSaveSync();
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushSave();
    };
    window.addEventListener('pagehide', flushSave);
    window.addEventListener('beforeunload', flushSave);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      flushSave();
      window.removeEventListener('pagehide', flushSave);
      window.removeEventListener('beforeunload', flushSave);
      document.removeEventListener('visibilitychange', onVisibility);
      sfx.stopBgm();
    };
  }, [loadCustomPortraits, autoResumeSave, persistCurrentSaveSync]);

  useEffect(() => {
    if (!save) return;
    const realmStr = getRealmDisplay(save.player.realmIndex, save.player.realmStage);
    const chapterNum = save.story.chapter;
    const daoIds = Object.values(save.characters)
      .filter((c) => c.daoCompanion)
      .map((c) => c.id);

    if (prevRealmRef.current && prevRealmRef.current !== realmStr) {
      setCeremony({
        id: Date.now(),
        kind: 'breakthrough',
        subtitle: '天 劫 破 境',
        title: `晋入 · ${realmStr}`,
        detail: `${save.player.name}引动九霄星辉淬炼灵脉，成功踏入「${realmStr}」，战力与寿元大幅暴涨！`,
      });
    } else if (prevDaoCountRef.current !== null && daoIds.length > prevDaoCountRef.current) {
      const latestId = daoIds[daoIds.length - 1];
      const name = CHARACTER_DEFS[latestId]?.name ?? '佳人';
      setCeremony({
        id: Date.now(),
        kind: 'dao_companion',
        subtitle: '红 尘 结 契',
        title: `与 ${name} 结为道侣`,
        detail: `双星同辉，山海为证。此后仙途风雪与斗法助战，${name}都将与你心意相通、并肩同行！`,
      });
    } else if (prevChapterRef.current !== null && chapterNum > prevChapterRef.current) {
      const ch = CHAPTERS.find((c) => c.chapter === chapterNum);
      if (ch) {
        setCeremony({
          id: Date.now(),
          kind: 'chapter',
          subtitle: `第 ${ch.chapter} 幕 开 启`,
          title: ch.title,
          detail: ch.goalSummary,
        });
      }
    }

    prevRealmRef.current = realmStr;
    prevChapterRef.current = chapterNum;
    prevDaoCountRef.current = daoIds.length;
  }, [save]);

  const handleRequestLandscapeFullscreen = async () => {
    try {
      await document.documentElement.requestFullscreen();
      const orient = screen.orientation as ScreenOrientation & { lock?: (mode: string) => Promise<void> };
      if (orient?.lock) {
        await orient.lock('landscape').catch(() => undefined);
      }
    } catch {
      // ignore if unsupported
    }
    setDismissPortraitTip(true);
  };

  if (!save) {
    return (
      <div className="theme-xianxia relative min-h-[100dvh] overflow-x-hidden bg-background text-foreground">
        <SceneCanvasBackdrop location="太素星台" isTitleScreen={true} />
        <div className="relative z-10">
          <CharacterSetupModal />
        </div>
      </div>
    );
  }

  return (
    <div className="theme-xianxia relative flex min-h-[100dvh] flex-col overflow-x-hidden bg-background text-foreground">
      {/* 全屏动态仙侠实景背景 + Phaser 3 场景粒子舞台层 */}
      <SceneCanvasBackdrop
        location={activeSceneId ? save.story.location : '太素星台'}
        sceneId={activeSceneId}
      />
      <div className="pointer-events-none fixed inset-0 z-0 opacity-75">
        <PhaserStageCanvas mode="scene" sceneId={activeSceneId} />
      </div>

      {/* 移动端竖屏提示横屏全屏浮层（小屏竖屏时显示，可一键全屏横屏或继续） */}
      {!dismissPortraitTip && (
        <div className="fixed inset-0 z-[60] hidden flex-col items-center justify-center bg-[#060914]/95 p-6 text-center backdrop-blur-md max-md:portrait:flex">
          <RotateCw className="mb-3 h-10 w-10 animate-spin text-amber-300" style={{ animationDuration: '6s' }} />
          <h3 className="font-serif-cn text-lg font-bold text-amber-100">建议横屏全屏畅游《问道红尘》</h3>
          <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-300">
            本作为 16:9 横屏仙侠舞台设计，横屏全屏可完整欣赏全员动态立绘、Phaser 3 双修特效与斗法战场。
          </p>
          <div className="mt-5 flex flex-col gap-2.5 w-full max-w-xs">
            <Button
              size="lg"
              onClick={handleRequestLandscapeFullscreen}
              className="gap-2 bg-gradient-to-r from-amber-500 to-yellow-300 font-serif-cn font-bold text-slate-950"
            >
              <Maximize2 className="h-4 w-4" />
              开启全屏横屏体验
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setDismissPortraitTip(true)}
              className="text-xs text-slate-400 hover:text-amber-200"
            >
              暂保持当前屏幕继续
            </Button>
          </div>
        </div>
      )}

      <TopStatusBar
        onOpenSave={() => setSaveDialogOpen(true)}
        onOpenRoster={() => {
          setChatDrawerOpen(false);
          setRosterTab('people');
          setRosterDrawerOpen(true);
        }}
        onOpenBag={() => {
          setChatDrawerOpen(false);
          setRosterTab('bag');
          setRosterDrawerOpen(true);
        }}
        onOpenStudio={() => setStudioOpen(true)}
        onOpenStoryFlow={() => setStoryFlowOpen(true)}
      />

      {/* 顶部浮动古风通知条 */}
      {toast && (
        <div className="pointer-events-none fixed left-1/2 top-14 z-50 w-max max-w-[92vw] -translate-x-1/2 sm:top-18">
          <div
            className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium shadow-xl backdrop-blur-md ${
              toast.tone === 'jade'
                ? 'border-emerald-400/50 bg-emerald-950/90 text-emerald-200'
                : toast.tone === 'rose'
                  ? 'border-rose-400/50 bg-rose-950/90 text-rose-200'
                  : 'border-amber-400/50 bg-amber-950/90 text-amber-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      <main className="relative flex flex-1 flex-col">
        {activeSceneId ? (
          <SceneInteractiveStage
            onOpenChat={() => {
              setRosterDrawerOpen(false);
              setChatDrawerOpen(true);
            }}
          />
        ) : (
          <SectWorldMap onOpenStoryFlow={() => setStoryFlowOpen(true)} />
        )}
      </main>

      {/* 结旬休整 · 宗门飞书弹窗 */}
      {activeLetter && (
        <div
          onClick={dismissLetter}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border-2 border-amber-300/70 bg-[#0b101e]/98 p-6 shadow-[0_0_45px_rgba(251,191,36,0.3)]"
          >
            <div className="mb-3 flex items-center gap-3">
              <img
                src={CHARACTER_DEFS[activeLetter.senderId].portraitUrl}
                alt={CHARACTER_DEFS[activeLetter.senderId].name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
                className="h-14 w-14 rounded-full border-2 border-amber-300 object-cover object-top shadow-lg"
              />
              <div>
                <p className="flex items-center gap-1.5 text-xs text-amber-300">
                  <Mail className="h-3.5 w-3.5" />
                  结旬休整 · 气血精力已回满
                </p>
                <h3 className="font-serif-cn text-lg font-bold text-amber-100">
                  {activeLetter.title}
                </h3>
              </div>
            </div>

            <p className="rounded-xl border border-amber-400/20 bg-white/5 p-3.5 font-serif-cn text-sm leading-relaxed text-amber-50/95">
              {activeLetter.body}
            </p>

            <p className="mt-3 text-center text-xs font-medium text-emerald-300">
              ✦ 奇遇收获：{activeLetter.rewardText}
            </p>

            <Button
              size="lg"
              onClick={dismissLetter}
              className="mt-4 w-full bg-gradient-to-r from-amber-500 to-amber-300 font-serif-cn font-bold text-slate-950"
            >
              收下礼单 · 开启新一旬
            </Button>
          </div>
        </div>
      )}

      {/* 左侧滑出抽屉：红颜谱 / 人物志 / 纳戒 */}
      {rosterDrawerOpen && (
        <div
          onClick={() => setRosterDrawerOpen(false)}
          className="fixed inset-0 z-40 flex justify-start bg-black/60 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-full w-full max-w-md flex-col border-r border-amber-400/30 bg-[#0b101e]/96 p-3 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setRosterDrawerOpen(false)}
              className="absolute right-3 top-3 z-20 rounded-full border border-white/15 bg-black/60 p-1.5 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="min-h-0 flex-1">
              <LeftCharacterPanel
                activeTab={rosterTab}
                onTabChange={setRosterTab}
                onOpenChat={() => {
                  setRosterDrawerOpen(false);
                  setChatDrawerOpen(true);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 右侧滑出抽屉：当面论道与赠礼 */}
      {chatDrawerOpen && (
        <div
          onClick={() => setChatDrawerOpen(false)}
          className="fixed inset-0 z-40 flex justify-end bg-black/60 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-full w-full max-w-md flex-col border-l border-amber-400/30 bg-[#0b101e]/96 p-3 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setChatDrawerOpen(false)}
              className="absolute right-3 top-3 z-20 rounded-full border border-white/15 bg-black/60 p-1.5 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="min-h-0 flex-1">
              <RightChatPanel />
            </div>
          </div>
        </div>
      )}

      <SaveLoadDialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen} />
      <PortraitStudioDialog open={studioOpen} onOpenChange={setStudioOpen} />
      <StoryFlowDialog open={storyFlowOpen} onOpenChange={setStoryFlowOpen} />
      <CeremonyOverlay ceremony={ceremony} onClose={() => setCeremony(null)} />
      <OnmyojiCombatModal />

      {/* 新增：修炼录（装备/功法/拜师/丹炉）、Phaser 3 双修演出、古阵解密 */}
      <CultivationSystemModal />
      <DualCultivationModal />
      <StoryPuzzleModal />

      <VideoCutsceneOverlay cutsceneId={activeCutsceneId} onClose={dismissCutscene} />
      <ShuraEventModal pair={activeShuraPair} onResolve={resolveShuraEvent} />
      <EndingOverlayModal
        endingId={activeEndingId}
        onClose={dismissEnding}
        onOpenStoryFlow={() => setStoryFlowOpen(true)}
        onRetryCurrentNode={() => {
          dismissEnding();
          const idx = Math.min(save.quest?.currentIndex ?? 0, 11);
          replayFromQuestNode(idx, 'rewind');
        }}
      />

      <BreakthroughTribulationModal
        open={tribulationOpen}
        nextRealmIndex={save.player.realmIndex + 1}
        nextRealmLabel={getRealmDisplay(save.player.realmIndex + 1, 0)}
        characters={save.characters}
        ownedPerkIds={save.player.destinyPerks ?? []}
        onComplete={completeTribulationBreakthrough}
      />
      <PetPalaceModal
        open={petPalaceOpen}
        pets={save.pets ?? {}}
        activePetId={save.activePetId}
        spiritStones={save.player.spiritStones}
        onClose={() => setPetPalaceOpen(false)}
        onUnlockPet={unlockPet}
        onSetActivePet={setActivePet}
        onFeedPet={feedPet}
      />
      <CaveAndArtifactModal
        open={caveOpen}
        save={save}
        onClose={() => setCaveOpen(false)}
        onUpgradeCave={upgradeCaveFacility}
        onUpgradeArtifact={upgradeArtifact}
        onToggleCore={toggleArtifactCore}
        onPromoteSectRank={promoteSectRank}
        onDualCultivate={dualCultivate}
      />
      <TournamentModal
        open={tournamentOpen}
        spiritStones={save.player.spiritStones}
        round1Won={Boolean(save.worldFlags.tournament_round_1_won)}
        round2Won={Boolean(save.worldFlags.tournament_round_2_won)}
        championWon={Boolean(save.worldFlags.won_jiuxiao_tournament)}
        onClose={() => setTournamentOpen(false)}
        onStartRoundBattle={startTournamentRoundBattle}
      />
      <AuctionHouseModal
        open={auctionOpen}
        spiritStones={save.player.spiritStones}
        xieRelation={save.characters.xie_fuguang?.relation ?? 0}
        cunningScore={save.player.alignment.cunning}
        hasArchitectOrPartyPerk={Boolean(
          save.player.destinyPerks?.some((p) => p === 'perk_merchant_favor' || p === 'perk_eloquence'),
        )}
        onClose={() => setAuctionOpen(false)}
        onWinLot={winAuctionLot}
        onResolveAmbush={resolveAuctionAmbush}
      />

      {/* 跨宗门御剑随机奇遇弹窗 */}
      {activeRandomEncounter && (
        <div
          onClick={dismissRandomEncounter}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-amber-400/50 bg-[#0b1022]/98 p-5 shadow-[0_0_45px_rgba(251,191,36,0.28)]"
          >
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-300" />
                <h3 className="font-serif-cn text-lg font-bold text-amber-100">
                  御剑奇遇 · {activeRandomEncounter.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={dismissRandomEncounter}
                className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="rounded-xl border border-white/10 bg-white/5 p-3.5 text-sm leading-relaxed text-amber-50/95">
              {activeRandomEncounter.desc}
            </p>
            <div className="mt-4 space-y-2">
              {activeRandomEncounter.choices.map((ch, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => resolveRandomEncounter(idx)}
                  className="w-full rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-2.5 text-left text-xs font-medium text-amber-100 transition hover:border-amber-300 hover:bg-amber-500/20 cursor-pointer"
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <DevDebugDrawer />
    </div>
  );
}
