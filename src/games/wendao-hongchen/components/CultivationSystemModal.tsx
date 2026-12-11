import { useState } from 'react';
import {
  Flame,
  Hammer,
  GraduationCap,
  Shield,
  Sparkles,
  Swords,
  X,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import {
  CAULDRON_DEFS,
  ELEMENT_DEFS,
  EQUIPMENT_DEFS,
  MASTER_DEFS,
  PILL_RECIPES,
  QUALITY_LABELS,
  SPIRIT_ROOT_TIERS,
  TECHNIQUE_DEFS,
  type CauldronId,
  type EquipSlot,
} from '../data/cultivationSystems';
import { REALMS, SPIRIT_ROOTS } from '../data/world';
import { computePlayerCombatStats } from '../engine/combatEngine';
import { useXiuxianStore } from '../store/useXiuxianStore';

const SLOT_LABELS: Record<EquipSlot, string> = {
  weapon: '主手法器',
  armor: '护身法衣',
  talisman: '灵佩护符',
  relic: '随身异宝',
};

const FACTION_LABELS: Record<string, { label: string; cls: string }> = {
  orthodox: { label: '正道', cls: 'border-sky-400/40 bg-sky-500/15 text-sky-200' },
  neutral: { label: '中立', cls: 'border-amber-400/40 bg-amber-500/15 text-amber-200' },
  demonic: { label: '魔道', cls: 'border-rose-400/40 bg-rose-500/15 text-rose-200' },
};

export function CultivationSystemModal() {
  const open = useXiuxianStore((s) => s.cultivationPanelOpen);
  const save = useXiuxianStore((s) => s.save);
  const setOpen = useXiuxianStore((s) => s.setCultivationPanelOpen);
  const buyGear = useXiuxianStore((s) => s.buyGear);
  const equipGear = useXiuxianStore((s) => s.equipGear);
  const enhanceGear = useXiuxianStore((s) => s.enhanceGear);
  const learnTechnique = useXiuxianStore((s) => s.learnTechnique);
  const equipTechnique = useXiuxianStore((s) => s.equipTechnique);
  const upgradeTechnique = useXiuxianStore((s) => s.upgradeTechnique);
  const apprenticeMaster = useXiuxianStore((s) => s.apprenticeMaster);
  const receiveMasterImpart = useXiuxianStore((s) => s.receiveMasterImpart);
  const upgradeCauldron = useXiuxianStore((s) => s.upgradeCauldron);

  const [tab, setTab] = useState<'gear' | 'techniques' | 'master' | 'cauldron'>('gear');

  if (!open || !save) return null;

  const { player } = save;
  const stats = computePlayerCombatStats(save);
  const rootDef = SPIRIT_ROOTS[player.spiritRoot] ?? SPIRIT_ROOTS.sword;
  const rootTier = SPIRIT_ROOT_TIERS[player.spiritRootTier ?? 'flawed'] ?? SPIRIT_ROOT_TIERS.flawed;
  const ownedGear = player.ownedGearIds ?? [];
  const equippedGear = player.equippedGear ?? {};
  const enhanceMap = player.gearEnhanceLevels ?? {};
  const learnedTechs = player.learnedTechniqueIds ?? [];
  const techLevels = player.techniqueLevels ?? {};
  const battleSkills = player.battleSkillIds ?? [];
  const curMaster = player.masterId ? MASTER_DEFS.find((m) => m.id === player.masterId) : null;

  return (
    <div
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-amber-400/45 bg-[#0a1022]/98 p-4 shadow-[0_0_50px_rgba(251,191,36,0.25)] sm:p-5"
      >
        {/* 顶栏与实时属性总览 */}
        <div className="mb-3 flex items-start justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h3 className="font-serif-cn text-lg font-bold text-amber-100 sm:text-xl">
              仙途修炼录 · 装备 · 功法 · 拜师 · 丹炉
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-300">
              <span className="rounded border border-rose-400/35 bg-rose-500/15 px-2 py-0.5 text-rose-200">
                气血 {player.hp ?? stats.maxHp}/{stats.maxHp}
              </span>
              <span className="rounded border border-sky-400/35 bg-sky-500/15 px-2 py-0.5 text-sky-200">
                灵力 {player.mp ?? stats.maxMp}/{stats.maxMp}
              </span>
              <span className="rounded border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-amber-200">
                攻 {stats.atk} · 防 {stats.def} · 暴 {Math.round(stats.critRate * 100)}%
              </span>
              <span
                className="rounded border px-2 py-0.5 font-medium"
                style={{ borderColor: `${rootTier.color}66`, color: rootTier.color }}
              >
                {rootTier.name}（{rootDef.name}）
              </span>
              {player.hasMeridianInjury && (
                <span className="rounded border border-rose-500/60 bg-rose-950/60 px-2 py-0.5 text-rose-300">
                  经脉暗伤（全战力 -22%）
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 四个页签 */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          {[
            { id: 'gear' as const, label: '装备法器 (+9强化)', icon: Swords },
            { id: 'techniques' as const, label: '功法神通与灵根', icon: BookOpen },
            { id: 'master' as const, label: '拜师学艺与传功', icon: GraduationCap },
            { id: 'cauldron' as const, label: '炼丹宝炉', icon: Flame },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sfx.click();
                  setTab(item.id);
                }}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'border-amber-300 bg-amber-400/20 text-amber-100'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:border-amber-400/40'
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-amber-300" />
                {item.label}
              </button>
            );
          })}
          <div className="ml-auto flex items-center rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-200">
            灵石：{player.spiritStones}
          </div>
        </div>

        {/* 内容区 */}
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          {tab === 'gear' && (
            <div className="space-y-4">
              {/* 当前4槽装备与强化 */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {(['weapon', 'armor', 'talisman', 'relic'] as EquipSlot[]).map((slot) => {
                  const gid = equippedGear[slot];
                  const g = EQUIPMENT_DEFS.find((e) => e.id === gid);
                  const lv = enhanceMap[slot] ?? 0;
                  const enhCost = 35 + lv * 30;
                  return (
                    <div
                      key={slot}
                      className="flex flex-col justify-between rounded-xl border border-amber-400/30 bg-white/5 p-3"
                    >
                      <div>
                        <p className="text-[10px] text-slate-400">{SLOT_LABELS[slot]}</p>
                        <p className="mt-0.5 font-serif-cn text-sm font-bold text-amber-100">
                          {g ? g.name : '空缺'}
                          {lv > 0 && <span className="ml-1 text-emerald-300">+{lv}</span>}
                        </p>
                        {g && (
                          <p className="mt-1 text-[10px] text-slate-300">
                            攻+{g.atkBonus} 防+{g.defBonus} 血+{g.hpBonus} 暴+{g.critBonus}%
                          </p>
                        )}
                      </div>
                      <Button
                        size="sm"
                        disabled={!g || lv >= 9 || player.spiritStones < enhCost}
                        onClick={() => enhanceGear(slot)}
                        className="mt-2 h-7 gap-1 bg-amber-500/20 text-[11px] text-amber-100 border border-amber-400/40 hover:bg-amber-500/30"
                      >
                        <Hammer className="h-3 w-3" />
                        {lv >= 9 ? '已满 +9' : `强化 (${enhCost}灵石)`}
                      </Button>
                    </div>
                  );
                })}
              </div>

              {/* 装备库 */}
              <div className="grid gap-2.5 sm:grid-cols-2">
                {EQUIPMENT_DEFS.filter((e) => e.price > 0 || ownedGear.includes(e.id)).map((item) => {
                  const isOwned = ownedGear.includes(item.id);
                  const isEquipped = equippedGear[item.slot] === item.id;
                  const q = QUALITY_LABELS[item.quality];
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/35 p-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-serif-cn text-sm font-bold text-amber-100">
                            {item.name}
                          </span>
                          <span
                            className="rounded border px-1.5 py-0.5 text-[10px]"
                            style={{ borderColor: `${q.color}66`, color: q.color }}
                          >
                            {q.label} · {SLOT_LABELS[item.slot]}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">{item.desc}</p>
                        <p className="mt-1 text-[10px] text-emerald-300">
                          攻+{item.atkBonus} · 防+{item.defBonus} · 血+{item.hpBonus} · 蓝+{item.mpBonus} · 暴+{item.critBonus}%
                        </p>
                      </div>
                      <div className="shrink-0">
                        {isEquipped ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            已装备
                          </span>
                        ) : isOwned ? (
                          <Button size="sm" variant="outline" onClick={() => equipGear(item.id)}>
                            换装
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            disabled={player.spiritStones < item.price}
                            onClick={() => buyGear(item.id)}
                            className="bg-amber-400 text-slate-950 font-bold hover:bg-amber-300"
                          >
                            {item.price} 灵石
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'techniques' && (
            <div className="space-y-4">
              {/* 灵根与奇遇觉醒概览 */}
              <div className="rounded-xl border border-amber-400/30 bg-white/5 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-serif-cn text-sm font-bold text-amber-100">
                      灵根品阶：<span style={{ color: rootTier.color }}>{rootTier.name}</span>（修炼倍率 ×{rootTier.cultSpeedMult}）
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">{rootTier.desc}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {[
                      { flag: 'cheat_astrolabe_blood', label: '星盘饮血启封' },
                      { flag: 'cheat_cold_pool', label: '寒潭洗髓改命' },
                      { flag: 'cheat_ancient_cauldron', label: '太素神鼎捡漏' },
                      { flag: 'cheat_sword_tomb_body', label: '剑冢星辰道体' },
                    ].map((c) => {
                      const done = Boolean(save.worldFlags[c.flag]);
                      return (
                        <span
                          key={c.flag}
                          className={`rounded-full border px-2 py-0.5 ${
                            done
                              ? 'border-amber-300 bg-amber-500/20 text-amber-200'
                              : 'border-white/10 bg-black/30 text-slate-500'
                          }`}
                        >
                          {done ? '✦ ' : '○ '}
                          {c.label}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 功法列表 */}
              <div className="grid gap-2.5 sm:grid-cols-2">
                {TECHNIQUE_DEFS.map((tech) => {
                  const isLearned = learnedTechs.includes(tech.id);
                  const lv = techLevels[tech.id] ?? 1;
                  const isEquipped =
                    tech.kind === 'main_method'
                      ? player.mainMethodId === tech.id
                      : battleSkills.includes(tech.id);
                  const el = ELEMENT_DEFS[tech.element];
                  const q = QUALITY_LABELS[tech.quality];
                  const upCost = 40 * lv;
                  return (
                    <div
                      key={tech.id}
                      className="flex flex-col justify-between rounded-xl border border-white/10 bg-black/35 p-3"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-serif-cn text-sm font-bold text-amber-100">
                            {tech.name}
                          </span>
                          <span
                            className="rounded border px-1.5 py-0.5 text-[10px]"
                            style={{ borderColor: `${q.color}66`, color: q.color }}
                          >
                            {q.label} · {tech.kind === 'main_method' ? '主修心法' : '斗法神通'}
                          </span>
                          <span
                            className="rounded border px-1.5 py-0.5 text-[10px]"
                            style={{ borderColor: `${el.color}55`, color: el.color }}
                          >
                            {el.name}系
                          </span>
                          {isLearned && (
                            <span className="text-[11px] font-bold text-emerald-300">第{lv}重</span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">{tech.desc}</p>
                        <p className="mt-1 text-[10px] text-sky-300">
                          {tech.kind === 'main_method'
                            ? `吐纳加成 +${tech.cultivationBonusPct ?? 0}% · 血+${tech.hpBonus ?? 0} · 防+${tech.defBonus ?? 0}`
                            : `威力倍率 ${(tech.powerRatio * 100).toFixed(0)}% · 攻+${tech.atkBonus ?? 0} · 需${REALMS[tech.minRealm].name}`}
                        </p>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        {!isLearned ? (
                          <Button
                            size="sm"
                            disabled={player.realmIndex < tech.minRealm || player.spiritStones < tech.costStones}
                            onClick={() => learnTechnique(tech.id)}
                            className="bg-amber-400 text-slate-950 font-bold hover:bg-amber-300"
                          >
                            参悟 ({tech.costStones} 灵石)
                          </Button>
                        ) : (
                          <>
                            <Button
                              size="sm"
                              variant={isEquipped ? 'default' : 'outline'}
                              onClick={() => equipTechnique(tech.id)}
                              className={isEquipped ? 'bg-emerald-500 text-slate-950 font-bold' : ''}
                            >
                              {isEquipped ? '已运转' : tech.kind === 'main_method' ? '设为主修' : '装配战技'}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={lv >= 5 || player.spiritStones < upCost}
                              onClick={() => upgradeTechnique(tech.id)}
                            >
                              {lv >= 5 ? '五重圆满' : `精进 (${upCost}灵石)`}
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'master' && (
            <div className="space-y-4">
              {/* 当前师门与灌顶传功 */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-amber-500/10 p-3.5">
                <div>
                  <p className="font-serif-cn text-sm font-bold text-amber-100">
                    当前师尊：{curMaster ? `${curMaster.name}（${curMaster.title}）` : '尚未拜师'}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-300">
                    {curMaster
                      ? `每 3 旬可向师尊请益一次「灌顶传功」，直接获得大量修为与心境加成。`
                      : '可择正道、中立或魔道至尊行拜师礼，入门即获镇派功法传承！'}
                  </p>
                </div>
                {curMaster && (
                  <Button
                    onClick={receiveMasterImpart}
                    className="gap-1.5 bg-gradient-to-r from-amber-500 to-yellow-300 font-serif-cn font-bold text-slate-950"
                  >
                    <Sparkles className="h-4 w-4" />
                    请师尊灌顶传功
                  </Button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {MASTER_DEFS.map((m) => {
                  const isMine = player.masterId === m.id;
                  const fac = FACTION_LABELS[m.faction] ?? FACTION_LABELS.neutral;
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                        isMine
                          ? 'border-emerald-400/60 bg-emerald-950/25'
                          : 'border-white/10 bg-black/35'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif-cn text-base font-bold text-amber-100">
                            {m.name}
                          </span>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] ${fac.cls}`}>
                            {fac.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-amber-300/90">{m.title}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{m.desc}</p>
                        <p className="mt-1.5 text-[11px] text-slate-400">
                          条件：{m.requirementText} · 拜师礼 {m.costStones} 灵石
                        </p>
                      </div>
                      <div className="mt-3">
                        {isMine ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                            <Shield className="h-3.5 w-3.5" />
                            已入此师门
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            disabled={player.realmIndex < m.minRealm || player.spiritStones < m.costStones}
                            onClick={() => apprenticeMaster(m.id)}
                            className="bg-amber-400 text-slate-950 font-bold hover:bg-amber-300"
                          >
                            行拜师礼 ({m.costStones} 灵石)
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'cauldron' && (
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-3">
                {(['bronze_cracked', 'crimson_xuan', 'taisu_ancient'] as CauldronId[]).map((cid) => {
                  const c = CAULDRON_DEFS[cid];
                  const isActive = (player.cauldronId ?? 'bronze_cracked') === cid;
                  const q = QUALITY_LABELS[c.quality];
                  return (
                    <div
                      key={cid}
                      className={`flex flex-col justify-between rounded-xl border p-4 ${
                        isActive
                          ? 'border-amber-300 bg-amber-500/15'
                          : 'border-white/10 bg-black/35'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-serif-cn text-base font-bold text-amber-100">
                            {c.name}
                          </span>
                          <span
                            className="rounded border px-1.5 py-0.5 text-[10px]"
                            style={{ borderColor: `${q.color}66`, color: q.color }}
                          >
                            {q.label}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-slate-300">{c.desc}</p>
                        <p className="mt-2 text-[11px] text-emerald-300">
                          成丹率 +{c.successBonus}% · 极品丹纹率 +{c.extremeRateBonus}%
                        </p>
                      </div>
                      <div className="mt-4">
                        {isActive ? (
                          <span className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-emerald-500/20 py-1.5 text-xs font-bold text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            当前启用的丹炉
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            disabled={player.spiritStones < c.price}
                            onClick={() => upgradeCauldron(cid)}
                            className="w-full bg-amber-400 text-slate-950 font-bold hover:bg-amber-300"
                          >
                            {c.price === 0 ? '切换回此炉' : `购置启用 (${c.price} 灵石)`}
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl border border-amber-400/25 bg-black/30 p-3.5">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 font-serif-cn text-sm font-bold text-amber-200">
                    <BookOpen className="h-4 w-4 text-amber-300" />
                    已收录丹方典籍（{(player.unlockedRecipeIds ?? []).length} / {PILL_RECIPES.length}）
                  </h3>
                  <span className="text-[11px] text-slate-400">须先习得丹方，方可在百草悬圃开炉炼丹</span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {PILL_RECIPES.map((r) => {
                    const learned = (player.unlockedRecipeIds ?? []).includes(r.id);
                    const q = QUALITY_LABELS[r.quality];
                    return (
                      <div
                        key={r.id}
                        className={`rounded-lg border p-2.5 ${
                          learned
                            ? 'border-emerald-400/35 bg-emerald-950/20'
                            : 'border-white/10 bg-white/[0.02] opacity-80'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-serif-cn text-xs font-bold text-amber-100">
                            {r.name}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              learned
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-white/10 text-slate-400'
                            }`}
                          >
                            {learned ? '已习得' : '未习得'}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-300">
                          <span style={{ color: q.color }}>[{q.label}]</span> 耗星露草×{r.herbCost}
                          {r.stoneCost > 0 ? ` · 灵石×${r.stoneCost}` : ''} · 修为+{r.cultivationReward}
                        </p>
                        <p className="mt-1 text-[10px] leading-relaxed text-amber-200/80">
                          {learned ? r.desc : `获取途径：${r.unlockHint}`}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
