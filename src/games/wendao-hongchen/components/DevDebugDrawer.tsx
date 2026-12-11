import { useState } from 'react';
import { Bug, Download, Sparkles, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { exportGameSavesJson, importGameSavesJson } from '@/core/storage';
import { CHARACTER_DEFS, ROMANCE_IDS } from '../data/characters';
import { PILL_RECIPES } from '../data/cultivationSystems';
import { MAIN_QUEST_STEPS, MAP_SCENES } from '../data/mainQuests';
import { REALMS } from '../data/world';
import { evaluateRelationshipStage } from '../engine/relationshipEngine';
import { useXiuxianStore } from '../store/useXiuxianStore';
import type { CharacterId, SceneId, XiuxianSaveState } from '../types';

const GAME_ID = 'wendao-hongchen';

/**
 * 仅在开发环境 (import.meta.env.DEV) 渲染的《问道红尘》开发者调试面板：
 * 支持一键跳幕、改境界/灵石/丹方、触发奇遇、调红颜好感、查 worldFlags 及导入导出存档。
 */
export function DevDebugDrawer() {
  const save = useXiuxianStore((s) => s.save);
  const enterScene = useXiuxianStore((s) => s.enterScene);
  const triggerCheatAwakening = useXiuxianStore((s) => s.triggerCheatAwakening);
  const saveToSlot = useXiuxianStore((s) => s.saveToSlot);
  const loadFromSlot = useXiuxianStore((s) => s.loadFromSlot);
  const pushToast = useXiuxianStore((s) => s.pushToast);

  const [open, setOpen] = useState(false);
  const [selectedChar, setSelectedChar] = useState<CharacterId>('shen_yanqiu');
  const [selectedScene, setSelectedScene] = useState<SceneId>('taisu_terrace');

  const isDev = Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV);
  if (!isDev || !save) return null;

  const patchSave = (updater: (cur: XiuxianSaveState) => XiuxianSaveState, toast: string) => {
    const cur = useXiuxianStore.getState().save;
    if (!cur) return;
    useXiuxianStore.setState({ save: updater(cur) });
    void saveToSlot('autosave');
    pushToast(`[DEV] ${toast}`, 'gold');
  };

  const handleExport = async () => {
    const json = await exportGameSavesJson<XiuxianSaveState>(GAME_ID);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wendao-saves-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('[DEV] 已导出全量存档 JSON', 'jade');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const text = await file.text();
      const res = await importGameSavesJson<XiuxianSaveState>(GAME_ID, text);
      if (res.error) {
        pushToast(`[DEV] 导入失败：${res.error}`, 'rose');
        return;
      }
      await loadFromSlot('autosave');
      pushToast(`[DEV] 成功导入 ${res.imported} 个存档槽位`, 'gold');
    };
    input.click();
  };

  const charRt = save.characters[selectedChar];
  const relStage = evaluateRelationshipStage(selectedChar, charRt, save.worldFlags);
  const activeFlags = Object.entries(save.worldFlags).filter(([, v]) => Boolean(v));

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="开发者调试面板 (仅 DEV 环境可见)"
        className="fixed bottom-3 right-3 z-50 flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-[#071412]/90 px-3 py-1.5 text-xs font-bold text-emerald-300 shadow-lg backdrop-blur-md hover:bg-emerald-950 cursor-pointer"
      >
        <Bug className="h-3.5 w-3.5" />
        DEV 调试
      </button>

      {open && (
        <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-emerald-400/40 bg-[#080e1a]/96 p-4 text-xs text-slate-200 shadow-2xl backdrop-blur-xl">
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-300" />
              <h3 className="font-serif-cn text-sm font-bold text-emerald-200">
                问道红尘 · 开发者调试面板
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto pr-1">
            {/* 1. 境界与资源快捷调节 */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-2">
              <p className="font-bold text-amber-200">境界与资源</p>
              <div className="flex flex-wrap gap-1.5">
                {REALMS.map((r, idx) => (
                  <button
                    key={r.name}
                    type="button"
                    onClick={() =>
                      patchSave(
                        (cur) => ({
                          ...cur,
                          player: {
                            ...cur.player,
                            realmIndex: idx,
                            realmStage: 1,
                            cultivation: cur.player.maxCultivation,
                          },
                        }),
                        `境界设为 ${r.name}中期`,
                      )
                    }
                    className={`rounded-md border px-2 py-1 cursor-pointer ${
                      save.player.realmIndex === idx
                        ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                        : 'border-white/15 bg-black/30 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {r.name}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    patchSave(
                      (cur) => ({
                        ...cur,
                        player: {
                          ...cur.player,
                          spiritStones: cur.player.spiritStones + 500,
                          cultivation: cur.player.cultivation + 300,
                          ap: cur.player.maxAp,
                        },
                      }),
                      '灵石 +500、修为 +300、精力回满',
                    )
                  }
                >
                  +500 灵石 / +300 修为
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    patchSave(
                      (cur) => ({
                        ...cur,
                        player: {
                          ...cur.player,
                          unlockedRecipeIds: PILL_RECIPES.map((r) => r.id),
                        },
                      }),
                      '已解锁全部 5 卷丹方',
                    )
                  }
                >
                  解锁全丹方
                </Button>
              </div>
            </div>

            {/* 2. 主线跳幕与四重奇遇 */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-2">
              <p className="font-bold text-amber-200">
                主线节点（当前第 {(save.quest?.currentIndex ?? 0) + 1} 幕 · {save.quest?.stage}）
              </p>
              <select
                value={save.quest?.currentIndex ?? 0}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  const step = MAIN_QUEST_STEPS[idx];
                  if (!step) return;
                  patchSave(
                    (cur) => ({
                      ...cur,
                      quest: {
                        ...(cur.quest ?? { currentIndex: 0, stage: 'intro', highestIndex: 0, pickedChoices: {}, unlockedEndings: [] }),
                        currentIndex: idx,
                        stage: 'intro',
                        highestIndex: Math.max(cur.quest?.highestIndex ?? 0, idx),
                      },
                    }),
                    `跳转至第 ${idx + 1} 幕：${step.title}`,
                  );
                  enterScene(step.introScene);
                }}
                className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-amber-100"
              >
                {MAIN_QUEST_STEPS.map((s) => (
                  <option key={s.index} value={s.index}>
                    第 {s.index + 1} 幕 · {s.title}
                  </option>
                ))}
              </select>
              <div className="flex flex-wrap gap-1.5">
                {(['cheat_astrolabe_blood', 'cheat_ancient_cauldron', 'cheat_cold_pool', 'cheat_sword_tomb_body'] as const).map(
                  (cid) => (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => triggerCheatAwakening(cid)}
                      className="rounded-md border border-purple-400/40 bg-purple-500/15 px-2 py-1 text-[11px] text-purple-200 hover:bg-purple-500/30 cursor-pointer"
                    >
                      触发 {cid.replace('cheat_', '')}
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* 3. 场景瞬移 */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-2">
              <p className="font-bold text-amber-200">场景直达（调试用）</p>
              <div className="flex gap-2">
                <select
                  value={selectedScene}
                  onChange={(e) => setSelectedScene(e.target.value as SceneId)}
                  className="flex-1 rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-amber-100"
                >
                  {MAP_SCENES.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.name} ({sc.id})
                    </option>
                  ))}
                </select>
                <Button size="sm" onClick={() => enterScene(selectedScene)}>
                  前往
                </Button>
              </div>
            </div>

            {/* 4. 红颜关系与阶段调试 */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-2">
              <p className="font-bold text-amber-200">红颜关系与阶段门禁</p>
              <select
                value={selectedChar}
                onChange={(e) => setSelectedChar(e.target.value as CharacterId)}
                className="w-full rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-amber-100"
              >
                {ROMANCE_IDS.map((cid) => (
                  <option key={cid} value={cid}>
                    {CHARACTER_DEFS[cid].name} · 好感 {save.characters[cid]?.relation ?? 0}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-emerald-300">
                当前阶段：【{relStage.stage.label}】 · 门禁：{relStage.gateMet ? '已达成' : '未达成'}（{relStage.nextHint}）
              </p>
              <div className="flex gap-1.5">
                {[30, 60, 85].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() =>
                      patchSave(
                        (cur) => ({
                          ...cur,
                          characters: {
                            ...cur.characters,
                            [selectedChar]: {
                              ...cur.characters[selectedChar],
                              relation: val,
                            },
                          },
                        }),
                        `${CHARACTER_DEFS[selectedChar].name} 好感设为 ${val}`,
                      )
                    }
                    className="rounded-md border border-rose-400/40 bg-rose-500/15 px-2.5 py-1 text-rose-200 hover:bg-rose-500/30 cursor-pointer"
                  >
                    好感={val}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. 存档 JSON 导出导入 */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-2">
              <p className="font-bold text-amber-200">存档备份与恢复</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={handleExport} className="flex-1 gap-1">
                  <Download className="h-3.5 w-3.5" />
                  导出 JSON
                </Button>
                <Button size="sm" variant="outline" onClick={handleImport} className="flex-1 gap-1">
                  <Upload className="h-3.5 w-3.5" />
                  导入 JSON
                </Button>
              </div>
            </div>

            {/* 6. WorldFlags 检视 */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1.5">
              <p className="font-bold text-amber-200">已激活 worldFlags（{activeFlags.length}）</p>
              <div className="flex max-h-32 flex-wrap gap-1 overflow-y-auto">
                {activeFlags.length === 0 ? (
                  <span className="text-slate-500">暂无标记</span>
                ) : (
                  activeFlags.map(([k]) => (
                    <span
                      key={k}
                      className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300"
                    >
                      {k}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
