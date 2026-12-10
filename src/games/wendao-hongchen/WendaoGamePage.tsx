import { useEffect, useRef, useState } from 'react';
import { Mail, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { CHAPTERS } from './data/chapters';
import { CHARACTER_DEFS } from './data/characters';
import { getRealmDisplay } from './data/world';
import { CeremonyOverlay, type CeremonyEvent } from './components/CeremonyOverlay';
import { CharacterSetupModal } from './components/CharacterSetupModal';
import { EndingOverlayModal } from './components/EndingOverlayModal';
import { LeftCharacterPanel } from './components/LeftCharacterPanel';
import { OnmyojiCombatModal } from './components/OnmyojiCombatModal';
import { PortraitStudioDialog } from './components/PortraitStudioDialog';
import { RightChatPanel } from './components/RightChatPanel';
import { SaveLoadDialog } from './components/SaveLoadDialog';
import { SceneCanvasBackdrop } from './components/SceneCanvasBackdrop';
import { SceneInteractiveStage } from './components/SceneInteractiveStage';
import { SectWorldMap } from './components/SectWorldMap';
import { ShuraEventModal } from './components/ShuraEventModal';
import { StoryFlowDialog } from './components/StoryFlowDialog';
import { TopStatusBar } from './components/TopStatusBar';
import { VideoCutsceneOverlay } from './components/VideoCutsceneOverlay';
import { usePortraitStore } from './store/usePortraitStore';
import { useXiuxianStore } from './store/useXiuxianStore';

export default function WendaoGamePage() {
  const save = useXiuxianStore((s) => s.save);
  const activeSceneId = useXiuxianStore((s) => s.activeSceneId);
  const activeLetter = useXiuxianStore((s) => s.activeLetter);
  const activeEndingId = useXiuxianStore((s) => s.activeEndingId);
  const activeCutsceneId = useXiuxianStore((s) => s.activeCutsceneId);
  const activeShuraPair = useXiuxianStore((s) => s.activeShuraPair);

  const dismissLetter = useXiuxianStore((s) => s.dismissLetter);
  const dismissEnding = useXiuxianStore((s) => s.dismissEnding);
  const dismissCutscene = useXiuxianStore((s) => s.dismissCutscene);
  const resolveShuraEvent = useXiuxianStore((s) => s.resolveShuraEvent);
  const replayFromQuestNode = useXiuxianStore((s) => s.replayFromQuestNode);
  const toast = useXiuxianStore((s) => s.toast);
  const loadCustomPortraits = usePortraitStore((s) => s.loadCustomPortraits);

  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [rosterDrawerOpen, setRosterDrawerOpen] = useState(false);
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [storyFlowOpen, setStoryFlowOpen] = useState(false);
  const [ceremony, setCeremony] = useState<CeremonyEvent | null>(null);

  const prevRealmRef = useRef<string | null>(null);
  const prevChapterRef = useRef<number | null>(null);
  const prevDaoCountRef = useRef<number | null>(null);

  useEffect(() => {
    loadCustomPortraits();
    return () => {
      sfx.stopBgm();
    };
  }, [loadCustomPortraits]);

  // 监测渡劫破境、章节推进、道侣结契，自动触发全屏仪式感过场演出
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
        detail: `双星同辉，山海为证。此后仙途风雪与斗法助战，${name}都将与你心意相通、解锁终极合击！`,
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

  if (!save) {
    return (
      <div className="theme-xianxia relative min-h-screen overflow-hidden bg-background text-foreground">
        <SceneCanvasBackdrop location="太素星台" isTitleScreen={true} />
        <div className="relative z-10">
          <CharacterSetupModal />
        </div>
      </div>
    );
  }

  return (
    <div className="theme-xianxia relative flex min-h-screen flex-col overflow-hidden bg-background text-foreground">
      {/* 全屏动态仙侠实景画布 */}
      <SceneCanvasBackdrop location={activeSceneId ? save.story.location : '太素星台'} />

      <TopStatusBar
        onOpenSave={() => setSaveDialogOpen(true)}
        onOpenRoster={() => {
          setChatDrawerOpen(false);
          setRosterDrawerOpen(true);
        }}
        onOpenStudio={() => setStudioOpen(true)}
        onOpenStoryFlow={() => setStoryFlowOpen(true)}
      />

      {/* 顶部浮动古风通知条 */}
      {toast && (
        <div className="pointer-events-none fixed left-1/2 top-18 z-50 -translate-x-1/2">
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

      {/* 主区域：宗门实景大地图 ↔ 全屏影游场景无缝切换 */}
      <main className="relative z-10 flex flex-1 flex-col">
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

      {/* 结旬休整 · 红颜搞笑传音飞书弹窗 */}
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
                  结旬休整 · 精力已回满 3/3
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
              笑纳礼单 · 开启新一旬！
            </Button>
          </div>
        </div>
      )}

      {/* 左侧滑出抽屉：红颜谱 / 宗门人物志 / 纳戒 */}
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
              <LeftCharacterPanel />
            </div>
          </div>
        </div>
      )}

      {/* 右侧滑出抽屉：传音玉简（全员实时 AI 聊天与赠礼） */}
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

      {/* 新增：精选4个视频CG过场、爆笑BE/正式结局结算卡、道侣吃醋修罗场 */}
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
    </div>
  );
}
