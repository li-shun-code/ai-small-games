import { useEffect, useState } from 'react';
import { Bot, FastForward, Flame, Shield, Sparkles, Swords, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { sfx } from '@/core/sfx';
import type { CombatUnit, SkillVfxType } from '../engine/combatEngine';
import { extractAssetKey, usePortraitStore } from '../store/usePortraitStore';
import { useXiuxianStore } from '../store/useXiuxianStore';
import { BattleVfxCanvas } from './BattleVfxCanvas';
import { XianxiaFallbackArt } from './XianxiaFallbackArt';

const VFX_META: Record<SkillVfxType, { badge: string; accent: string }> = {
  slash: { badge: '剑芒破空', accent: 'from-sky-500/85 via-cyan-400/90 to-amber-300/85' },
  flame: { badge: '妖火焚天', accent: 'from-orange-600/90 via-rose-500/90 to-amber-300/85' },
  dragon: { badge: '太古龙威', accent: 'from-amber-500/95 via-sky-400/95 to-amber-200/95' },
  heal: { badge: '灵韵护持', accent: 'from-emerald-500/85 via-teal-400/85 to-amber-200/80' },
  debuff: { badge: '玄术镇压', accent: 'from-purple-600/90 via-fuchsia-500/85 to-indigo-400/85' },
  ultimate: { badge: '星火奥义', accent: 'from-amber-500/95 via-yellow-300/95 to-sky-400/90' },
};

function StageUnitPortrait({ unit, isBoss }: { unit: CombatUnit; isBoss: boolean }) {
  const customMap = usePortraitStore((s) => s.customMap);
  const assetKey = extractAssetKey(unit.avatarUrl);
  const customSrc = assetKey ? customMap[assetKey] : undefined;
  const effectiveSrc = customSrc || unit.avatarUrl;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [effectiveSrc]);

  if (effectiveSrc && !imgFailed) {
    return (
      <img
        src={effectiveSrc}
        alt={unit.name}
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover object-top"
      />
    );
  }

  return (
    <XianxiaFallbackArt
      assetKey={assetKey || unit.uid}
      name={unit.name}
      subtitle={unit.title}
      themeColor={isBoss ? '#fbbf24' : unit.side === 'ally' ? '#38bdf8' : '#f43f5e'}
      compact
    />
  );
}

/**
 * 爽快版阴阳师式全屏战斗舞台（2.0）：
 * - 新增【自动战斗】+【1x / 2x 加速】开关，刷图省心、BOSS战可随时接管
 * - 60fps Canvas 招式弹道、龙息光柱、流星雨与粒子爆炸
 * - 右侧阴阳师经典垂直滑轨行动条 (0% → 100%)
 */
export function OnmyojiCombatModal() {
  const battle = useXiuxianStore((s) => s.activeCombat);
  const combatAutoBattle = useXiuxianStore((s) => s.combatAutoBattle);
  const combatSpeed = useXiuxianStore((s) => s.combatSpeed);
  const setCombatAutoBattle = useXiuxianStore((s) => s.setCombatAutoBattle);
  const setCombatSpeed = useXiuxianStore((s) => s.setCombatSpeed);
  const performCombatSkill = useXiuxianStore((s) => s.performCombatSkill);
  const closeCombatAndClaimRewards = useXiuxianStore((s) => s.closeCombatAndClaimRewards);
  const customMap = usePortraitStore((s) => s.customMap);

  const [selectedEnemyUid, setSelectedEnemyUid] = useState<string | null>(null);

  if (!battle) return null;

  const allies = battle.units.filter((u) => u.side === 'ally');
  const enemies = battle.units.filter((u) => u.side === 'enemy');
  const activeUnit = battle.units.find((u) => u.uid === battle.activeUnitUid) ?? null;
  const isPlayerTurn = Boolean(activeUnit && activeUnit.side === 'ally' && battle.status === 'ongoing');

  const aliveEnemies = enemies.filter((e) => e.alive);
  const effectiveTargetUid =
    aliveEnemies.find((e) => e.uid === selectedEnemyUid)?.uid ?? aliveEnemies[0]?.uid;

  const cast = battle.lastCast;
  const isHeavyCast = Boolean(cast && (cast.vfx === 'dragon' || cast.vfx === 'ultimate'));
  const castMeta = cast ? VFX_META[cast.vfx] : null;
  const aliveUnits = battle.units.filter((u) => u.alive);

  const renderStageFighter = (unit: CombatUnit, isBoss: boolean) => {
    const isActive = unit.uid === battle.activeUnitUid;
    const isTargeted = unit.side === 'enemy' && unit.uid === effectiveTargetUid && unit.alive;
    const hpPct = Math.max(0, Math.round((unit.hp / unit.maxHp) * 100));
    const floating = battle.lastFloatingText[unit.uid];

    const isLastActor = cast?.actorUid === unit.uid;
    const isLastTarget = Boolean(cast?.targetUids.includes(unit.uid));
    const lungeClass = isLastActor
      ? unit.side === 'ally'
        ? 'animate-lunge-up'
        : 'animate-lunge-down'
      : '';
    const hitShakeClass = isLastTarget && cast?.vfx !== 'heal' ? 'animate-hit-shake' : '';

    return (
      <div
        key={`${unit.uid}_${isLastActor || isLastTarget ? cast?.id ?? 0 : 0}`}
        onClick={() => {
          if (unit.side === 'enemy' && unit.alive) {
            sfx.click();
            setSelectedEnemyUid(unit.uid);
          }
        }}
        className={`group relative flex flex-col items-center transition-all ${
          !unit.alive ? 'opacity-35 grayscale' : unit.side === 'enemy' ? 'cursor-pointer' : ''
        } ${lungeClass} ${hitShakeClass}`}
      >
        {floating && (
          <div className="pointer-events-none absolute -top-6 z-30 whitespace-nowrap rounded-full border border-amber-200/70 bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-0.5 font-serif-cn text-sm font-black text-slate-950 shadow-[0_0_18px_rgba(251,191,36,0.9)]">
            {floating}
          </div>
        )}

        <div
          className={`relative overflow-hidden rounded-2xl border-2 transition-all ${
            isBoss ? 'h-32 w-28 sm:h-60 sm:w-52' : 'h-28 w-24 sm:h-48 sm:w-36'
          } ${
            isActive
              ? 'border-amber-300 shadow-[0_0_28px_rgba(251,191,36,0.55)] ring-2 ring-amber-300/60 scale-[1.03]'
              : isTargeted
                ? 'border-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.45)]'
                : unit.side === 'ally'
                  ? 'border-sky-400/40 bg-slate-950/70'
                  : 'border-rose-400/40 bg-slate-950/70 hover:border-rose-400/80'
          }`}
        >
          <StageUnitPortrait unit={unit} isBoss={isBoss} />

          {isTargeted && (
            <span className="absolute right-2 top-2 rounded-full bg-rose-600/90 px-2 py-0.5 text-[10px] font-bold text-white shadow">
              集火
            </span>
          )}
          {isActive && (
            <span className="absolute left-2 top-2 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-950 shadow">
              行动中
            </span>
          )}

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent p-2.5 pt-7">
            <div className="flex items-center justify-between gap-1">
              <span className="truncate font-serif-cn text-sm font-bold text-white">
                {unit.name}
              </span>
              <span className="text-[10px] text-amber-300">速{unit.spd}</span>
            </div>

            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className={`h-full transition-all duration-300 ${
                  unit.side === 'ally'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-300'
                    : 'bg-gradient-to-r from-rose-600 to-orange-400'
                }`}
                style={{ width: `${hpPct}%` }}
              />
            </div>

            <div className="mt-1 flex items-center justify-between text-[10px] text-slate-200/90">
              <span>
                {unit.hp}/{unit.maxHp}
              </span>
              {unit.shield > 0 && (
                <span className="flex items-center gap-0.5 text-sky-300">
                  <Shield className="h-3 w-3" />
                  {unit.shield}
                </span>
              )}
            </div>

            <div className="mt-1 flex flex-wrap gap-1">
              {unit.buffs.atkUp > 0 && <Badge variant="jade" className="px-1 py-0 text-[9px]">攻↑</Badge>}
              {unit.buffs.spdUp > 0 && <Badge variant="jade" className="px-1 py-0 text-[9px]">速↑</Badge>}
              {unit.debuffs.defDown > 0 && <Badge variant="destructive" className="px-1 py-0 text-[9px]">破防</Badge>}
              {unit.debuffs.slow > 0 && <Badge variant="destructive" className="px-1 py-0 text-[9px]">减速</Badge>}
              {unit.debuffs.bleed > 0 && <Badge variant="destructive" className="px-1 py-0 text-[9px]">灼血</Badge>}
            </div>
          </div>
        </div>

        <div
          className={`-mt-2 h-3 rounded-full blur-sm transition-all ${
            isBoss ? 'w-40' : 'w-28'
          } ${
            isActive
              ? 'bg-amber-400/70'
              : unit.side === 'ally'
                ? 'bg-sky-400/35'
                : 'bg-rose-500/40'
          }`}
        />
      </div>
    );
  };

  const arenaBgUrl = customMap['bg_battle_arena'] || './assets/games/wendao-hongchen/bg_battle_arena.webp';

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#060913] text-foreground">
      <img
        src={arenaBgUrl}
        alt="星海斗法擂台"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = 'none';
        }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(6, 10, 22, 0.22), rgba(6, 9, 19, 0.78) 78%, rgba(4, 7, 15, 0.94) 100%)',
        }}
      />

      {/* 顶部战场标题栏 + 自动战斗/2x加速开关 */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/20 bg-black/50 px-3 py-2 backdrop-blur-md sm:px-5 sm:py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-400/50 bg-amber-500/15 text-amber-300">
            <Swords className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif-cn text-lg font-bold tracking-wider text-amber-200">
                {battle.encounter.title}
              </h2>
              {battle.realmSuppressionGap > 0 && (
                <span className="rounded-full border border-rose-400/60 bg-rose-600/30 px-2.5 py-0.5 text-[11px] font-bold text-rose-200">
                  高阶境界压制 +{battle.realmSuppressionGap} 重
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">{battle.encounter.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              sfx.click();
              setCombatAutoBattle(!combatAutoBattle);
            }}
            className={`gap-1.5 ${
              combatAutoBattle
                ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                : 'border-white/20 bg-white/5 text-slate-200'
            }`}
          >
            <Bot className="h-3.5 w-3.5" />
            {combatAutoBattle ? '自动斗法：开' : '自动斗法：关'}
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              sfx.click();
              setCombatSpeed(combatSpeed === 1 ? 2 : 1);
            }}
            className={`gap-1 ${
              combatSpeed === 2
                ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                : 'border-white/20 bg-white/5 text-slate-200'
            }`}
          >
            <FastForward className="h-3.5 w-3.5" />
            {combatSpeed}x 速度
          </Button>
        </div>
      </header>

      {/* 中央主战场舞台 + 60fps Canvas 招式弹道层 + 阴阳师右侧垂直滑轨行动条 */}
      <div
        key={isHeavyCast ? `shake_${cast?.id}` : 'steady'}
        className={`relative z-10 flex flex-1 flex-col items-center justify-between gap-2 overflow-y-auto px-2 py-2 sm:flex-row sm:gap-4 sm:px-10 sm:py-4 ${
          isHeavyCast ? 'animate-hit-shake' : ''
        }`}
      >
        <BattleVfxCanvas cast={cast} />

        {cast && castMeta && (
          <div
            key={cast.id}
            className="animate-skill-banner pointer-events-none absolute left-1/2 top-[16%] z-40 flex items-center gap-3 rounded-full border border-amber-200/70 bg-black/80 px-6 py-2 shadow-[0_0_32px_rgba(251,191,36,0.45)] backdrop-blur-md"
          >
            <span
              className={`rounded-full bg-gradient-to-r px-2.5 py-0.5 text-[11px] font-bold text-slate-950 ${castMeta.accent}`}
            >
              {castMeta.badge}
            </span>
            <span className="font-serif-cn text-base font-bold tracking-widest text-amber-100">
              {cast.actorName} · 「{cast.skillName}」
            </span>
          </div>
        )}

        <div className="flex flex-1 flex-wrap items-center justify-center gap-4 sm:gap-6">
          {allies.map((u) => renderStageFighter(u, false))}
        </div>

        <div className="pointer-events-none hidden flex-col items-center px-2 opacity-40 lg:flex">
          <div className="h-24 w-px bg-gradient-to-b from-transparent via-amber-400 to-transparent" />
          <span className="my-2 font-serif-cn text-sm tracking-widest text-amber-300">斗法</span>
          <div className="h-24 w-px bg-gradient-to-b from-transparent via-amber-400 to-transparent" />
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-center gap-4 sm:gap-6">
          {enemies.map((u, idx) => renderStageFighter(u, enemies.length === 1 || idx === 0))}
        </div>

        <div className="relative ml-2 hidden h-[78%] w-16 shrink-0 flex-col items-center justify-between rounded-full border border-amber-400/25 bg-black/50 py-3 backdrop-blur-md md:flex">
          <span className="text-[10px] text-slate-400">起点</span>
          <div className="relative my-2 w-1 flex-1 rounded-full bg-gradient-to-b from-slate-700 via-sky-500/60 to-amber-400">
            {aliveUnits.map((u) => {
              const pct = u.uid === battle.activeUnitUid ? 100 : Math.min(98, Math.max(0, u.actionBar));
              return (
                <div
                  key={u.uid}
                  title={`${u.name} (${Math.round(pct)}%)`}
                  className={`absolute left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 flex h-8 w-8 items-center justify-center rounded-full border-2 font-serif-cn text-xs font-bold shadow-lg ${
                    u.uid === battle.activeUnitUid
                      ? 'z-20 scale-115 border-amber-300 bg-amber-400 text-slate-950'
                      : u.side === 'ally'
                        ? 'z-10 border-sky-400 bg-sky-950 text-sky-100'
                        : 'z-10 border-rose-400 bg-rose-950 text-rose-100'
                  }`}
                  style={{ top: `${pct}%` }}
                >
                  {u.avatarLabel}
                </div>
              );
            })}
          </div>
          <span className="text-[10px] font-bold text-amber-300">出手</span>
        </div>
      </div>

      {/* 底部阴阳师式星火祭坛 & 雕花技能栏 */}
      <footer className="relative z-20 max-h-[38dvh] overflow-y-auto border-t border-amber-400/25 bg-[#090e1b]/95 px-3 py-2.5 backdrop-blur-lg sm:px-8 sm:py-3.5">
        {battle.status === 'ongoing' ? (
          <div className="mx-auto flex max-w-6xl flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-sky-400/25 bg-sky-950/30 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.9)]" />
                <div>
                  <p className="text-xs font-bold text-sky-200">
                    星火 {battle.spiritFire}/{battle.maxSpiritFire}
                  </p>
                  <p className="text-[10px] text-slate-400">充能 {battle.fireProgress}/5</p>
                </div>
              </div>
              <div className="flex gap-1.5">
                {Array.from({ length: battle.maxSpiritFire }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-3.5 w-3.5 rounded-full border transition-all ${
                      idx < battle.spiritFire
                        ? 'border-sky-200 bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.95)]'
                        : 'border-slate-700 bg-slate-900'
                    }`}
                  />
                ))}
              </div>
            </div>

            {isPlayerTurn && activeUnit && !combatAutoBattle ? (
              <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-3">
                {activeUnit.skills.map((skill, idx) => {
                  const enoughFire = battle.spiritFire >= skill.fireCost;
                  const isUlt = skill.fireCost >= 3;
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      disabled={!enoughFire}
                      onClick={() => performCombatSkill(skill, effectiveTargetUid)}
                      className={`group relative overflow-hidden rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                        enoughFire
                          ? isUlt
                            ? 'border-amber-400/70 bg-gradient-to-r from-amber-500/20 via-amber-400/10 to-slate-900/80 hover:border-amber-300 hover:shadow-[0_0_20px_rgba(251,191,36,0.35)] cursor-pointer'
                            : 'border-amber-400/35 bg-slate-900/80 hover:border-amber-300 hover:bg-amber-500/12 cursor-pointer'
                          : 'border-white/10 bg-slate-950/50 opacity-40 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif-cn text-sm font-bold text-amber-100">
                          {['壹', '贰', '叁'][idx] ?? ''} · {skill.name}
                        </span>
                        <Badge
                          variant={skill.fireCost === 0 ? 'secondary' : 'default'}
                          className="text-[10px]"
                        >
                          {skill.fireCost === 0 ? '普攻' : `${skill.fireCost} 星火`}
                        </Badge>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-300/85">
                        {skill.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-1 items-center justify-center gap-2 py-3 text-sm text-amber-200">
                <Sparkles className="h-4 w-4 animate-spin" />
                <span className="font-serif-cn">
                  {combatAutoBattle
                    ? `自动托管中 · 【${activeUnit?.name ?? '...'}】正在施展神通...`
                    : `敌方【${activeUnit?.name ?? '...'}】正在施展神通...`}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-400/50 bg-amber-500/12 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <Trophy className="h-8 w-8 text-amber-300" />
              <div>
                <p className="font-serif-cn text-xl font-bold text-amber-200">
                  {battle.status === 'victory' ? '剑鸣星落 · 斗法大胜！' : '灵力耗竭 · 暂且退回宗门'}
                </p>
                <p className="text-xs text-slate-300">
                  {battle.status === 'victory'
                    ? `战利品：修为 +${battle.encounter.rewards.cultivation}、灵石 +${battle.encounter.rewards.spiritStones}`
                    : battle.realmSuppressionGap > 0
                      ? `境界差距达 ${battle.realmSuppressionGap} 重，遭强敌灵压重创！请先讨伐低阶妖兽积攒经验、强化法器功法、闭关破境后再来挑战。`
                      : '不妨闭关修炼、强化法器与功法，或邀两位高好感红颜助战后再来挑战！'}
                </p>
              </div>
            </div>
            <Button
              size="lg"
              className="bg-gradient-to-r from-amber-500 to-amber-300 font-serif-cn font-bold text-slate-950"
              onClick={closeCombatAndClaimRewards}
            >
              {battle.status === 'victory' ? '领取战利品并返回' : '返回宗门调息'}
            </Button>
          </div>
        )}
      </footer>
    </div>
  );
}
