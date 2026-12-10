import { useState } from 'react';
import { CheckCircle2, Heart, Lock, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { ITEM_CATALOG } from '../data/items';
import { PET_DEFS, type PetDef, type PetId } from '../data/petsAndPuzzles';
import { useXiuxianStore } from '../store/useXiuxianStore';
import type { PetRuntimeState } from '../types';

interface Props {
  open: boolean;
  pets: Record<string, PetRuntimeState>;
  activePetId?: string | null;
  spiritStones: number;
  onClose: () => void;
  onUnlockPet: (petId: PetId) => void;
  onSetActivePet: (petId: PetId | null) => void;
  onFeedPet: (petId: PetId, itemId?: string) => void;
}

const FEEDABLE_ITEM_IDS = ['star_herb', 'frost_lotus', 'star_fruit'];

export function PetPalaceModal({
  open,
  pets,
  activePetId,
  spiritStones,
  onClose,
  onUnlockPet,
  onSetActivePet,
  onFeedPet,
}: Props) {
  const [selectedId, setSelectedId] = useState<PetId>('pet_fox');
  const inventory = useXiuxianStore((s) => s.save?.inventory ?? []);

  if (!open) return null;

  const selectedDef: PetDef = PET_DEFS.find((p) => p.id === selectedId) ?? PET_DEFS[0];
  const rt = pets[selectedDef.id] ?? {
    id: selectedDef.id,
    unlocked: false,
    intimacy: 0,
    evolutionStage: 1 as const,
  };
  const stageIdx = Math.min(2, Math.max(0, (rt.evolutionStage || 1) - 1));
  const feedableSlots = inventory.filter(
    (s) => FEEDABLE_ITEM_IDS.includes(s.itemId) && s.count > 0 && ITEM_CATALOG[s.itemId],
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-amber-400/45 bg-[#0b1224]/98 p-5 shadow-[0_0_50px_rgba(251,191,36,0.25)]"
      >
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h3 className="font-serif-cn text-xl font-bold text-amber-100">
              灵宠仙苑 · 机缘驯服与灵物蕴养
            </h3>
            <p className="text-xs text-slate-400">
              达成仙途历练与机缘即可结契 5 大灵宠，以纳戒灵草灵果喂养进化、随行助战
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid flex-1 gap-4 overflow-y-auto md:grid-cols-[240px_1fr]">
          {/* 左侧 5 宠列表 */}
          <div className="space-y-2">
            {PET_DEFS.map((pet) => {
              const prt = pets[pet.id];
              const isUnlocked = Boolean(prt?.unlocked);
              const isActive = activePetId === pet.id;
              return (
                <button
                  key={pet.id}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setSelectedId(pet.id);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                    selectedId === pet.id
                      ? 'border-amber-400 bg-amber-500/15'
                      : 'border-white/10 bg-white/5 hover:border-amber-400/40'
                  }`}
                >
                  <img
                    src={pet.imageUrl}
                    alt={pet.name}
                    className={`h-11 w-11 rounded-lg object-cover ${!isUnlocked ? 'grayscale opacity-60' : ''}`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-serif-cn text-sm font-bold text-amber-100">
                        {pet.name}
                      </span>
                      {isActive && (
                        <span className="rounded bg-emerald-500/25 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                          出战中
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-slate-400">
                      {isUnlocked
                        ? `亲密 ${prt.intimacy}/100 · ${pet.stageNames[(prt.evolutionStage || 1) - 1]}`
                        : '未结契 · 历练驯服'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 右侧详情与驯服/投喂区 */}
          <div className="rounded-xl border border-white/10 bg-black/35 p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <img
                src={selectedDef.imageUrl}
                alt={selectedDef.name}
                className={`h-24 w-24 shrink-0 rounded-2xl border border-amber-400/40 object-cover ${
                  !rt.unlocked ? 'grayscale opacity-70' : ''
                }`}
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-serif-cn text-lg font-bold text-amber-100">
                    {selectedDef.name} · {selectedDef.title}
                  </h4>
                  <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-[11px] text-amber-200">
                    {rt.unlocked ? selectedDef.stageNames[stageIdx] : selectedDef.species}
                  </span>
                </div>
                <p className="mt-1 text-xs text-emerald-200/90">{selectedDef.passiveDesc}</p>
                <p className="mt-1 text-[11px] text-slate-400">结契机缘：{selectedDef.unlockHint}</p>
              </div>
            </div>

            {!rt.unlocked ? (
              <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-950/20 p-4">
                <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="space-y-1 text-xs text-amber-100">
                    <p className="flex items-center gap-1.5 font-semibold text-amber-200">
                      <Lock className="h-4 w-4 text-amber-300" />
                      结契条件
                    </p>
                    <p className="text-slate-300">{selectedDef.taming.conditionLabel}</p>
                  </div>
                  <Button
                    onClick={() => onUnlockPet(selectedDef.id)}
                    className="shrink-0 bg-gradient-to-r from-amber-400 to-amber-300 font-serif-cn font-bold text-slate-950"
                  >
                    <Sparkles className="mr-1.5 h-4 w-4" />
                    诚心结契驯服
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs text-slate-300">
                        亲密度：<strong className="text-amber-300">{rt.intimacy} / 100</strong>
                        <span className="ml-2 text-[11px] text-slate-400">
                          （40 二阶进化 · 80 三阶终极形态）
                        </span>
                      </p>
                      <div className="mt-1.5 h-2 w-48 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full bg-gradient-to-r from-rose-400 to-amber-300"
                          style={{ width: `${Math.min(100, rt.intimacy)}%` }}
                        />
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => onSetActivePet(activePetId === selectedDef.id ? null : selectedDef.id)}
                      className={
                        activePetId === selectedDef.id
                          ? 'bg-emerald-500 text-slate-950 font-bold'
                          : 'bg-amber-400 text-slate-950 font-bold'
                      }
                    >
                      <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                      {activePetId === selectedDef.id ? '取消出战' : '设为出战灵宠'}
                    </Button>
                  </div>

                  {/* 灵石与纳戒真实灵物喂养 */}
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                    <Button
                      size="sm"
                      disabled={spiritStones < 25 || rt.intimacy >= 100}
                      onClick={() => onFeedPet(selectedDef.id)}
                      className="gap-1 border border-rose-400/40 bg-rose-500/20 text-xs text-rose-100 hover:bg-rose-500/30"
                    >
                      <Heart className="h-3.5 w-3.5" />
                      灵石蕴养 (25灵石 / +15亲密)
                    </Button>
                    {feedableSlots.map((slot) => {
                      const item = ITEM_CATALOG[slot.itemId];
                      if (!item) return null;
                      return (
                        <Button
                          key={slot.itemId}
                          size="sm"
                          variant="outline"
                          disabled={rt.intimacy >= 100}
                          onClick={() => onFeedPet(selectedDef.id, slot.itemId)}
                          className="border-emerald-400/40 bg-emerald-500/15 text-xs text-emerald-100 hover:bg-emerald-500/25"
                        >
                          投喂【{item.name}】×{slot.count}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
