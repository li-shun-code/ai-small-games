import { useEffect, useRef, useState } from 'react';
import { Download, History, PlusCircle, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { sfx } from '@/core/sfx';
import { useXiuxianStore } from '../store/useXiuxianStore';

const MANUAL_SLOTS = ['slot_1', 'slot_2', 'slot_3', 'slot_4', 'slot_5', 'slot_6'] as const;

export function SaveLoadDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const {
    save,
    saveSlots,
    refreshSlots,
    saveToSlot,
    createVersionSnapshot,
    loadFromSlot,
    removeSlot,
    importSaveJson,
    resetToSetup,
    pushToast,
  } = useXiuxianStore();

  const [tab, setTab] = useState<'versions' | 'manual'>('versions');
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      refreshSlots();
      setImportMsg(null);
    }
  }, [open, refreshSlots]);

  const autoSlot = saveSlots.find((s) => s.slotId === 'autosave');
  const historySlots = saveSlots.filter(
    (s) => s.slotId.startsWith('ver_') || s.slotId === 'autosave_backup',
  );

  const handleExport = () => {
    if (!save) return;
    sfx.click();
    const blob = new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wendao-hongchen-${save.player.name}-turn${save.meta.turnCount}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('已导出本地 JSON 存档文件！', 'jade');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = await importSaveJson(text);
    setImportMsg(res.message);
    if (res.ok) onOpenChange(false);
    e.target.value = '';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-serif-cn text-xl text-primary">
            <Save className="h-5 w-5" />
            多版本玉简存档管理
          </DialogTitle>
          <DialogDescription>
            双层本地持久化（IndexedDB + localStorage 同步镜像），自动保留最近 8 个历史版本，开新周目也不会覆盖旧存档。
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <Button
              size="sm"
              variant={tab === 'versions' ? 'default' : 'outline'}
              className="gap-1.5 text-xs"
              onClick={() => {
                sfx.click();
                setTab('versions');
              }}
            >
              <History className="h-3.5 w-3.5" />
              历史版本 ({historySlots.length + (autoSlot ? 1 : 0)})
            </Button>
            <Button
              size="sm"
              variant={tab === 'manual' ? 'default' : 'outline'}
              className="gap-1.5 text-xs"
              onClick={() => {
                sfx.click();
                setTab('manual');
              }}
            >
              <Save className="h-3.5 w-3.5" />
              手动槽位 (6)
            </Button>
          </div>

          {save && (
            <Button
              size="sm"
              variant="outline"
              className="gap-1 border-amber-400/45 text-xs text-amber-200 hover:bg-amber-500/15"
              onClick={async () => {
                await createVersionSnapshot('手动留档快照');
                sfx.chimeReward();
                pushToast('已将当前进度留存为一个新的历史版本！', 'gold');
              }}
            >
              <PlusCircle className="h-3.5 w-3.5" />
              立即存为新版本
            </Button>
          )}
        </div>

        {tab === 'versions' ? (
          <div className="max-h-[46dvh] space-y-2 overflow-y-auto pr-1">
            {autoSlot && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-400/45 bg-amber-500/10 p-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant="jade">当前自动档</Badge>
                    <span className="truncate text-xs font-semibold text-foreground">
                      {autoSlot.title}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {autoSlot.summary} · {new Date(autoSlot.updatedAt).toLocaleString()}
                  </p>
                </div>
                <Button
                  size="sm"
                  className="h-7 shrink-0 text-xs"
                  onClick={async () => {
                    await loadFromSlot(autoSlot.slotId);
                    onOpenChange(false);
                  }}
                >
                  读取
                </Button>
              </div>
            )}

            {historySlots.length === 0 ? (
              <p className="rounded-lg border border-border/60 bg-secondary/20 py-6 text-center text-xs text-muted-foreground">
                暂无历史版本快照。推进主线、战斗胜利、破境、结旬或点击上方「立即存为新版本」后会自动留档。
              </p>
            ) : (
              historySlots.map((slot, idx) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/30 p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">版本 v{historySlots.length - idx}</Badge>
                      <span className="truncate text-xs font-semibold text-foreground">
                        {slot.title}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {slot.summary} · {new Date(slot.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button
                      size="sm"
                      className="h-7 text-xs"
                      onClick={async () => {
                        await loadFromSlot(slot.slotId);
                        onOpenChange(false);
                      }}
                    >
                      回档
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-red-300"
                      onClick={() => removeSlot(slot.slotId)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="max-h-[46dvh] space-y-2 overflow-y-auto pr-1">
            {MANUAL_SLOTS.map((slotId, idx) => {
              const existing = saveSlots.find((s) => s.slotId === slotId);
              return (
                <div
                  key={slotId}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/30 p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">玉简槽位 {idx + 1}</Badge>
                      {existing ? (
                        <span className="truncate text-xs font-semibold text-foreground">
                          {existing.title}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">空槽位</span>
                      )}
                    </div>
                    {existing && (
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {existing.summary} · {new Date(existing.updatedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={async () => {
                        await saveToSlot(slotId, `手动槽位 ${idx + 1}`);
                        sfx.chimeReward();
                        pushToast(`已保存至玉简槽位 ${idx + 1}`, 'gold');
                      }}
                    >
                      存入
                    </Button>
                    {existing && (
                      <>
                        <Button
                          size="sm"
                          className="h-7 text-xs"
                          onClick={async () => {
                            await loadFromSlot(slotId);
                            onOpenChange(false);
                          }}
                        >
                          读取
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-red-300"
                          onClick={() => removeSlot(slotId)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {importMsg && (
          <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-200">
            {importMsg}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="gap-1.5" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" />
              导出 JSON
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              导入 JSON
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleImportFile}
            />
          </div>
          <Button
            size="sm"
            variant="ghost"
            className="gap-1 text-xs text-muted-foreground hover:text-red-300"
            onClick={() => {
              onOpenChange(false);
              resetToSetup();
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            返回开局（保留存档）
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
