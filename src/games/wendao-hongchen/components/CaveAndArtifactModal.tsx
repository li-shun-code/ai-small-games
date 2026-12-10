import { useState } from 'react';
import { Award, Crown, Flame, Heart, Sparkles, Wrench, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { CHARACTER_DEFS, ROMANCE_IDS } from '../data/characters';
import {
  ARTIFACT_CORES,
  CAVE_FACILITIES,
  DESTINY_PERK_BY_ID,
  SECT_RANKS,
} from '../data/expansions';
import type {
  CaveFacilitiesState,
  CharacterId,
  NatalArtifactState,
  XiuxianSaveState,
} from '../types';

interface Props {
  open: boolean;
  save: XiuxianSaveState;
  onClose: () => void;
  onUpgradeCave: (key: keyof CaveFacilitiesState) => void;
  onUpgradeArtifact: (mode: 'forge' | 'firmware') => void;
  onToggleCore: (coreId: string) => void;
  onPromoteSectRank: () => void;
  onDualCultivate: (charId: CharacterId) => void;
}

export function CaveAndArtifactModal({
  open,
  save,
  onClose,
  onUpgradeCave,
  onUpgradeArtifact,
  onToggleCore,
  onPromoteSectRank,
  onDualCultivate,
}: Props) {
  const [tab, setTab] = useState<'cave' | 'artifact' | 'rank' | 'dual'>('cave');

  if (!open) return null;

  const facilities: CaveFacilitiesState = save.caveFacilities ?? {
    spiritArray: 0,
    herbGreenhouse: 0,
    teaShop: 0,
  };
  const artifact: NatalArtifactState = save.natalArtifact ?? {
    name: '太素星盘',
    forgeLevel: 1,
    firmwareLevel: 1,
    equippedCores: [],
    unlockedCores: [],
  };
  const runeLevel = artifact.firmwareLevel ?? artifact.spiritLevel ?? 1;
  const currentRank = save.player.sectRank ?? 0;
  const nextRankDef = SECT_RANKS.find((r) => r.rank === currentRank + 1);
  const daoCompanions = ROMANCE_IDS.filter((id) => save.characters[id]?.daoCompanion);
  const perks = save.player.destinyPerks ?? [];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-amber-400/45 bg-[#0a1020]/98 shadow-[0_0_50px_rgba(251,191,36,0.25)]"
      >
        {/* 洞府横幅 */}
        <div className="relative h-32 w-full shrink-0 overflow-hidden border-b border-amber-400/25">
          <img
            src="./assets/games/wendao-hongchen/bg_immortal_cave.webp"
            alt="私人洞府"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a1020] via-[#0a1020]/50 to-transparent" />
          <div className="absolute inset-x-4 bottom-3 flex items-end justify-between">
            <div>
              <h3 className="font-serif-cn text-xl font-bold text-amber-100">
                🏡 洞府仙居 · 太素星盘 · 宗门阶位
              </h3>
              <p className="text-xs text-slate-300">
                当前灵石：{save.player.spiritStones} · 声望：{save.player.reputation} · 精力：{save.player.ap}/{save.player.maxAp}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-black/50 p-1 text-slate-300 hover:bg-white/15 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 标签栏 */}
        <div className="flex flex-wrap gap-1.5 border-b border-white/10 bg-black/30 px-4 py-2.5">
          {[
            { id: 'cave' as const, label: '洞府基建' },
            { id: 'artifact' as const, label: '本命太素星盘' },
            { id: 'rank' as const, label: '宗门晋升与道果' },
            { id: 'dual' as const, label: `道侣双修 (${daoCompanions.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                sfx.click();
                setTab(item.id);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                tab === item.id
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {tab === 'cave' && (
            <div className="space-y-3">
              {CAVE_FACILITIES.map((fac) => {
                const lv = facilities[fac.key] ?? 0;
                const cost = lv < 3 ? fac.upgradeCosts[lv] : 0;
                return (
                  <div
                    key={fac.key}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{fac.icon}</span>
                        <h4 className="font-serif-cn text-sm font-bold text-amber-100">
                          {fac.name}（Lv.{lv} / 3）
                        </h4>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">{fac.desc}</p>
                      <p className="mt-1 text-[11px] text-emerald-300">{fac.effectPerLevel}</p>
                    </div>
                    <Button
                      size="sm"
                      disabled={lv >= 3 || save.player.spiritStones < cost}
                      onClick={() => onUpgradeCave(fac.key)}
                      className="shrink-0 bg-amber-400 font-bold text-slate-950 hover:bg-amber-300"
                    >
                      {lv >= 3 ? '已满级' : `升级 (${cost} 灵石)`}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'artifact' && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-rose-400/35 bg-rose-950/20 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-sm font-bold text-rose-100">
                      <Flame className="h-4 w-4 text-rose-300" />
                      裴疏影锻造强化 · Lv.{artifact.forgeLevel}
                    </span>
                    <Button
                      size="sm"
                      disabled={artifact.forgeLevel >= 5 || save.player.spiritStones < artifact.forgeLevel * 90}
                      onClick={() => onUpgradeArtifact('forge')}
                      className="bg-rose-500/80 text-white hover:bg-rose-400"
                    >
                      {artifact.forgeLevel >= 5 ? '满阶' : `重铸 (${artifact.forgeLevel * 90}灵石)`}
                    </Button>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300">每级提升全队基础攻击 +5% 与生命 +12</p>
                </div>

                <div className="rounded-xl border border-sky-400/35 bg-sky-950/20 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-sm font-bold text-sky-100">
                      <Wrench className="h-4 w-4 text-sky-300" />
                      苏晚星阵纹刻录 · Lv.{runeLevel}
                    </span>
                    <Button
                      size="sm"
                      disabled={runeLevel >= 5 || save.player.spiritStones < runeLevel * 90}
                      onClick={() => onUpgradeArtifact('firmware')}
                      className="bg-sky-500/80 text-white hover:bg-sky-400"
                    >
                      {runeLevel >= 5 ? '满阶' : `刻阵纹 (${runeLevel * 90}灵石)`}
                    </Button>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300">每级提升全队暴击 +4% 与速度 +4</p>
                </div>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-bold text-amber-200">
                  妖兽核心插槽（已装配 {artifact.equippedCores.length} / 3）
                </h4>
                <div className="grid gap-2 sm:grid-cols-2">
                  {ARTIFACT_CORES.map((core) => {
                    const unlocked = artifact.unlockedCores.includes(core.id);
                    const equipped = artifact.equippedCores.includes(core.id);
                    return (
                      <div
                        key={core.id}
                        className={`rounded-xl border p-3 ${
                          equipped
                            ? 'border-amber-400 bg-amber-500/15'
                            : 'border-white/10 bg-white/5'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif-cn text-sm font-bold text-amber-100">
                            {core.name}
                          </span>
                          {unlocked ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onToggleCore(core.id)}
                              className="h-7 text-xs"
                            >
                              {equipped ? '卸下' : '镶嵌'}
                            </Button>
                          ) : (
                            <span className="text-[10px] text-slate-500">未获取</span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-emerald-300">{core.passiveDesc}</p>
                        <p className="mt-0.5 text-[10px] text-slate-400">来源：{core.sourceDesc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'rank' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-400/35 bg-amber-950/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-bold text-amber-100">
                      <Crown className="h-4 w-4 text-amber-300" />
                      当前宗门阶位：{SECT_RANKS[currentRank]?.title ?? '外门弟子'}
                    </p>
                    <p className="mt-1 text-xs text-emerald-300">
                      每旬自动领取宗门俸禄：+{SECT_RANKS[currentRank]?.stipendStones ?? 20} 灵石
                    </p>
                  </div>
                  {nextRankDef && (
                    <Button
                      size="sm"
                      disabled={!nextRankDef.checkEligible(save)}
                      onClick={onPromoteSectRank}
                      className="bg-amber-400 font-bold text-slate-950"
                    >
                      晋升为【{nextRankDef.title}】
                    </Button>
                  )}
                </div>
                {nextRankDef && (
                  <p className="mt-2 text-xs text-slate-300">
                    下一阶位晋升条件：{nextRankDef.requirementText}
                  </p>
                )}
              </div>

              <div>
                <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-200">
                  <Award className="h-4 w-4 text-amber-300" />
                  已觉醒先天本命词条（{perks.length}）
                </h4>
                {perks.length === 0 ? (
                  <p className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-400">
                    每次突破大境界（如筑基、金丹、元婴）完成渡劫仪式后，即可觉醒三选一强力本命词条！
                  </p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {perks.map((pid) => {
                      const def = DESTINY_PERK_BY_ID[pid];
                      if (!def) return null;
                      return (
                        <div key={pid} className="rounded-xl border border-amber-400/30 bg-white/5 p-3">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-amber-100 text-xs">{def.name}</span>
                            <span className="text-[10px] text-emerald-300">{def.tag}</span>
                          </div>
                          <p className="mt-1 text-[11px] text-slate-300">{def.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'dual' && (
            <div className="space-y-3">
              {daoCompanions.length === 0 ? (
                <p className="rounded-xl border border-white/10 bg-white/5 p-4 text-center text-xs text-slate-400">
                  尚未与任何红颜结为道侣（好感度达 80 并在主线/誓约事件结契后即可在此开启双修共悟）！
                </p>
              ) : (
                daoCompanions.map((id) => {
                  const def = CHARACTER_DEFS[id];
                  const rt = save.characters[id];
                  return (
                    <div
                      key={id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-rose-400/35 bg-rose-950/20 p-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={def.portraitUrl}
                          alt={def.name}
                          className="h-12 w-12 rounded-xl object-cover object-top"
                        />
                        <div>
                          <p className="font-serif-cn text-sm font-bold text-rose-100">
                            {def.name} · 道侣
                          </p>
                          <p className="text-xs text-slate-300">
                            好感 {rt.relation} · 共悟一次（1 AP）：修为 +65、心境 +15、好感 +8
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        disabled={save.player.ap < 1}
                        onClick={() => onDualCultivate(id)}
                        className="gap-1.5 bg-gradient-to-r from-rose-400 to-amber-300 font-bold text-slate-950"
                      >
                        <Heart className="h-3.5 w-3.5" />
                        双修共悟 (1 AP)
                      </Button>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
