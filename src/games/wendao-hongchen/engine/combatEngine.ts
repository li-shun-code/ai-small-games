import { CHARACTER_DEFS } from '../data/characters';
import { ARTIFACT_CORE_BY_ID } from '../data/expansions';
import { PET_BY_ID } from '../data/petsAndPuzzles';
import { REALMS, SPIRIT_ROOTS } from '../data/world';
import type {
  CharacterId,
  CombatEncounterDef,
  CombatSkill,
  XiuxianSaveState,
} from '../types';

export type SkillVfxType = 'slash' | 'flame' | 'dragon' | 'heal' | 'debuff' | 'ultimate';

export interface CombatUnit {
  uid: string;
  side: 'ally' | 'enemy';
  name: string;
  title: string;
  characterId?: CharacterId;
  avatarUrl?: string;
  avatarLabel: string;
  maxHp: number;
  hp: number;
  shield: number;
  atk: number;
  def: number;
  spd: number;
  critRate: number;
  actionBar: number;
  buffs: {
    atkUp: number;
    spdUp: number;
  };
  debuffs: {
    defDown: number;
    slow: number;
    bleed: number;
  };
  skills: CombatSkill[];
  alive: boolean;
}

export interface CombatLogEntry {
  id: string;
  text: string;
  tone: 'normal' | 'crit' | 'heal' | 'ultimate' | 'enemy' | 'system';
}

export interface CombatCastEvent {
  id: number;
  actorUid: string;
  actorName: string;
  actorSide: 'ally' | 'enemy';
  skillName: string;
  vfx: SkillVfxType;
  targetUids: string[];
}

export interface CombatBattleState {
  encounter: CombatEncounterDef;
  units: CombatUnit[];
  spiritFire: number;
  maxSpiritFire: number;
  fireProgress: number;
  roundNumber: number;
  activeUnitUid: string | null;
  status: 'ongoing' | 'victory' | 'defeat';
  logs: CombatLogEntry[];
  lastHitUid: string | null;
  lastFloatingText: Record<string, string>;
  lastCast: CombatCastEvent | null;
  activePerks?: string[];
}

export interface CombatBuffOptions {
  atkBonusPct?: number;
  enemyDefDown?: boolean;
}

const PLAYER_SKILLS: CombatSkill[] = [
  {
    id: 'pl_s1',
    name: '太素星剑',
    fireCost: 0,
    targetType: 'enemy_single',
    powerRatio: 1.05,
    gainFire: 1,
    vfx: 'slash',
    desc: '挥出星辉剑芒攻击单体，并为全队凝聚 1 点星火。',
  },
  {
    id: 'pl_s2',
    name: '观星破阵',
    fireCost: 2,
    targetType: 'enemy_single',
    powerRatio: 1.45,
    pushBar: 25,
    applyDebuff: 'def_down',
    vfx: 'debuff',
    desc: '洞悉敌方破绽，造成伤害、破防并击退其行动条 25%。',
  },
  {
    id: 'pl_s3',
    name: '九霄星轨落',
    fireCost: 3,
    targetType: 'enemy_all',
    powerRatio: 1.6,
    vfx: 'ultimate',
    desc: '引动体内星盘共鸣，星陨横扫敌方全体，造成高额群体爆发！',
  },
];

export function createCombatBattle(
  state: XiuxianSaveState,
  encounter: CombatEncounterDef,
  assistIds: CharacterId[],
  options?: CombatBuffOptions,
): CombatBattleState {
  const realm = REALMS[Math.min(state.player.realmIndex, REALMS.length - 1)];
  const root = SPIRIT_ROOTS[state.player.spiritRoot];
  const perks = state.player.destinyPerks ?? [];

  let bonusAtkPct = options?.atkBonusPct ?? 0;
  let bonusCritPct = 0;
  let bonusSpdPct = 0;
  let bonusHpFlat = 0;
  let bonusStartFire = 0;

  if (perks.includes('perk_heart_seal')) {
    bonusSpdPct += 15;
    bonusCritPct += 15;
    bonusStartFire += 2;
  }
  if (perks.includes('perk_ten_li_sword')) {
    bonusAtkPct += 18;
  }

  if (state.natalArtifact) {
    bonusHpFlat += (state.natalArtifact.forgeLevel - 1) * 25;
    bonusAtkPct += (state.natalArtifact.firmwareLevel - 1) * 4;
    for (const cid of state.natalArtifact.equippedCores) {
      const core = ARTIFACT_CORE_BY_ID[cid];
      if (core) {
        bonusAtkPct += core.atkBonusPct;
        bonusCritPct += core.critBonusPct;
        bonusHpFlat += core.hpBonus;
      }
    }
  }

  if (state.activePetId) {
    const petDef = PET_BY_ID[state.activePetId as keyof typeof PET_BY_ID];
    const petRt = state.pets?.[state.activePetId];
    if (petDef && petRt?.unlocked) {
      const stageMult = 1 + (petRt.evolutionStage - 1) * 0.25;
      bonusAtkPct += Math.round(petDef.combatBonus.atkPct * stageMult);
      bonusCritPct += Math.round(petDef.combatBonus.critPct * stageMult);
      bonusHpFlat += Math.round(petDef.combatBonus.hpBonus * stageMult);
      bonusStartFire += petDef.combatBonus.startFire ?? 0;
    }
  }

  const atkMultAll = 1 + bonusAtkPct / 100;
  const spdMultAll = 1 + bonusSpdPct / 100;
  const critAddAll = bonusCritPct / 100;

  const playerMaxHp = Math.round(1080 * realm.hpMult) + bonusHpFlat;
  const playerUnit: CombatUnit = {
    uid: 'ally_player',
    side: 'ally',
    name: state.player.name,
    title: `${realm.name}修士`,
    avatarLabel: state.player.name.slice(0, 1) || '道',
    maxHp: playerMaxHp,
    hp: playerMaxHp,
    shield: 0,
    atk: Math.round(145 * realm.atkMult * atkMultAll),
    def: Math.round(80 * realm.hpMult * 0.85),
    spd: Math.round((118 + root.speedBonus) * spdMultAll),
    critRate: Math.min(0.95, 0.2 + state.player.mindset * 0.001 + critAddAll),
    actionBar: 35,
    buffs: { atkUp: 0, spdUp: 0 },
    debuffs: { defDown: 0, slow: 0, bleed: 0 },
    skills: PLAYER_SKILLS,
    alive: true,
  };

  const allyUnits: CombatUnit[] = [playerUnit];

  for (const cid of assistIds.slice(0, 2)) {
    const def = CHARACTER_DEFS[cid];
    const rt = state.characters[cid];
    const relationMult = 1 + Math.max(0, rt.relation) * 0.004 + (rt.daoCompanion ? 0.15 : 0);
    const cp = def.combatProfile;
    const maxHp = Math.round(cp.baseHp * realm.hpMult * relationMult) + bonusHpFlat;
    allyUnits.push({
      uid: `ally_${cid}`,
      side: 'ally',
      name: def.name,
      title: rt.daoCompanion ? '道侣同心' : def.title,
      characterId: cid,
      avatarUrl: def.portraitUrl,
      avatarLabel: def.name.slice(0, 1),
      maxHp,
      hp: maxHp,
      shield: 0,
      atk: Math.round(cp.baseAtk * realm.atkMult * relationMult * atkMultAll),
      def: Math.round(cp.baseDef * realm.hpMult * 0.85),
      spd: Math.round(cp.baseSpd * spdMultAll),
      critRate: Math.min(0.95, cp.critRate + (rt.daoCompanion ? 0.12 : 0) + critAddAll),
      actionBar: 25,
      buffs: { atkUp: 0, spdUp: 0 },
      debuffs: { defDown: 0, slow: 0, bleed: 0 },
      skills: cp.skills,
      alive: true,
    });
  }

  const enemyUnits: CombatUnit[] = encounter.enemies.map((e, idx) => ({
    uid: `enemy_${e.id}_${idx}`,
    side: 'enemy',
    name: e.name,
    title: e.title,
    avatarUrl: e.avatarUrl,
    avatarLabel: e.avatarLabel,
    maxHp: options?.enemyDefDown ? Math.round(e.maxHp * 0.75) : e.maxHp,
    hp: options?.enemyDefDown ? Math.round(e.maxHp * 0.75) : e.maxHp,
    shield: 0,
    atk: e.atk,
    def: options?.enemyDefDown ? Math.round(e.def * 0.75) : e.def,
    spd: e.spd,
    critRate: 0.12,
    actionBar: 15,
    buffs: { atkUp: 0, spdUp: 0 },
    debuffs: { defDown: options?.enemyDefDown ? 3 : 0, slow: 0, bleed: 0 },
    skills: e.skills,
    alive: true,
  }));

  const startFire = Math.min(8, 3 + bonusStartFire);
  const initial: CombatBattleState = {
    encounter,
    units: [...allyUnits, ...enemyUnits],
    spiritFire: startFire,
    maxSpiritFire: 8,
    fireProgress: 0,
    roundNumber: 1,
    activeUnitUid: null,
    status: 'ongoing',
    logs: [
      {
        id: 'init',
        text: `【${encounter.title}】斗法开启！全队共享初始 ${startFire} 点星火${bonusAtkPct > 0 ? `（增益攻击 +${bonusAtkPct}%）` : ''}。`,
        tone: 'system',
      },
    ],
    lastHitUid: null,
    lastFloatingText: {},
    lastCast: null,
    activePerks: perks,
  };

  return advanceActionBarToNextTurn(initial);
}

function getEffectiveSpeed(u: CombatUnit): number {
  let s = u.spd;
  if (u.buffs.spdUp > 0) s *= 1.25;
  if (u.debuffs.slow > 0) s *= 0.78;
  return Math.max(40, s);
}

export function advanceActionBarToNextTurn(battle: CombatBattleState): CombatBattleState {
  if (battle.status !== 'ongoing') return battle;

  const units = battle.units.map((u) => ({ ...u, buffs: { ...u.buffs }, debuffs: { ...u.debuffs } }));
  const aliveUnits = units.filter((u) => u.alive);
  if (!aliveUnits.length) return battle;

  let minTicks = Infinity;
  for (const u of aliveUnits) {
    const remaining = Math.max(0, 100 - u.actionBar);
    const ticks = remaining / getEffectiveSpeed(u);
    if (ticks < minTicks) minTicks = ticks;
  }

  for (const u of aliveUnits) {
    u.actionBar = Math.min(100, u.actionBar + getEffectiveSpeed(u) * minTicks);
  }

  aliveUnits.sort((a, b) => b.actionBar - a.actionBar || getEffectiveSpeed(b) - getEffectiveSpeed(a));
  const actor = aliveUnits[0];
  actor.actionBar = 0;

  const logs = [...battle.logs];
  if (actor.debuffs.bleed > 0) {
    const bleedDmg = Math.max(20, Math.round(actor.maxHp * 0.06));
    actor.hp = Math.max(0, actor.hp - bleedDmg);
    logs.push({
      id: `bleed_${Date.now()}_${Math.random()}`,
      text: `${actor.name}受灼烧/流血侵蚀，损失 ${bleedDmg} 气血！`,
      tone: 'enemy',
    });
    if (actor.hp <= 0) {
      actor.alive = false;
      const nextStatus = checkBattleOutcome(units);
      return {
        ...battle,
        units,
        status: nextStatus,
        logs: logs.slice(-24),
        activeUnitUid: null,
      };
    }
  }

  return {
    ...battle,
    units,
    activeUnitUid: actor.uid,
    logs: logs.slice(-24),
  };
}

function checkBattleOutcome(units: CombatUnit[]): 'ongoing' | 'victory' | 'defeat' {
  const alliesAlive = units.some((u) => u.side === 'ally' && u.alive);
  const enemiesAlive = units.some((u) => u.side === 'enemy' && u.alive);
  if (!enemiesAlive) return 'victory';
  if (!alliesAlive) return 'defeat';
  return 'ongoing';
}

function inferSkillVfx(skill: CombatSkill): SkillVfxType {
  if (skill.vfx) return skill.vfx;
  if (skill.targetType.startsWith('ally') || skill.targetType === 'self') return 'heal';
  if (skill.fireCost >= 3) return 'ultimate';
  if (skill.applyDebuff === 'bleed') return 'flame';
  if (skill.pushBar || skill.applyDebuff) return 'debuff';
  return 'slash';
}

export function executeCombatSkill(
  battle: CombatBattleState,
  skill: CombatSkill,
  targetUid?: string,
): { next: CombatBattleState; vfx: SkillVfxType } {
  const units = battle.units.map((u) => ({ ...u, buffs: { ...u.buffs }, debuffs: { ...u.debuffs } }));
  const actor = units.find((u) => u.uid === battle.activeUnitUid);
  if (!actor || !actor.alive) return { next: battle, vfx: 'slash' };

  let spiritFire = battle.spiritFire;
  let fireProgress = battle.fireProgress;
  let roundNumber = battle.roundNumber;
  const logs = [...battle.logs];
  const floating: Record<string, string> = {};
  let lastHitUid: string | null = null;

  if (actor.side === 'ally') {
    if (spiritFire < skill.fireCost) return { next: battle, vfx: 'slash' };
    spiritFire = Math.max(0, spiritFire - skill.fireCost);
  }

  const allies = units.filter((u) => u.side === actor.side && u.alive);
  const enemies = units.filter((u) => u.side !== actor.side && u.alive);

  let targets: CombatUnit[] = [];
  if (skill.targetType === 'self') {
    targets = [actor];
  } else if (skill.targetType === 'ally_all') {
    targets = allies;
  } else if (skill.targetType === 'ally_single') {
    targets = [allies.find((a) => a.uid === targetUid) ?? allies[0]].filter(Boolean);
  } else if (skill.targetType === 'enemy_all') {
    targets = enemies;
  } else {
    targets = [enemies.find((e) => e.uid === targetUid) ?? enemies[0]].filter(Boolean);
  }

  const vfx = inferSkillVfx(skill);
  const atkVal = actor.atk * (actor.buffs.atkUp > 0 ? 1.25 : 1);

  for (const t of targets) {
    if (skill.targetType === 'enemy_single' || skill.targetType === 'enemy_all') {
      const effDef = t.def * (t.debuffs.defDown > 0 ? 0.65 : 1);
      const raw = Math.max(25, atkVal * skill.powerRatio * (300 / (300 + effDef)));
      const isCrit = Math.random() < actor.critRate;
      const dmg = Math.round(raw * (isCrit ? 1.55 : 1) * (0.94 + Math.random() * 0.12));

      let remaining = dmg;
      if (t.shield > 0) {
        const absorbed = Math.min(t.shield, remaining);
        t.shield -= absorbed;
        remaining -= absorbed;
      }
      t.hp = Math.max(0, t.hp - remaining);
      if (t.hp <= 0) t.alive = false;
      lastHitUid = t.uid;
      floating[t.uid] = isCrit ? `暴击 -${dmg}` : `-${dmg}`;

      if (skill.pushBar && t.alive) {
        t.actionBar = Math.max(0, t.actionBar - skill.pushBar);
        floating[t.uid] += ` 推条`;
      }
      if (skill.applyDebuff && t.alive) {
        if (skill.applyDebuff === 'def_down') t.debuffs.defDown = 2;
        if (skill.applyDebuff === 'slow') t.debuffs.slow = 2;
        if (skill.applyDebuff === 'bleed') t.debuffs.bleed = 2;
      }

      logs.push({
        id: `hit_${Date.now()}_${Math.random()}`,
        text: `${actor.name}施展【${skill.name}】命中${t.name}，造成 ${dmg} 点${isCrit ? '暴击' : ''}伤害！`,
        tone: actor.side === 'enemy' ? 'enemy' : isCrit ? 'crit' : skill.fireCost >= 3 ? 'ultimate' : 'normal',
      });
    } else {
      const notes: string[] = [];
      if (skill.powerRatio > 0) {
        const healMult = actor.side === 'ally' && battle.activePerks?.includes('perk_healer_dad') ? 1.3 : 1;
        const healAmt = Math.round(t.maxHp * skill.powerRatio * healMult);
        t.hp = Math.min(t.maxHp, t.hp + healAmt);
        notes.push(`+${healAmt}`);
      }
      if (skill.shieldRatio) {
        const sh = Math.round(t.maxHp * skill.shieldRatio);
        t.shield = Math.max(t.shield, sh);
        notes.push(`护盾+${sh}`);
      }
      if (skill.pullBar) {
        t.actionBar = Math.min(100, t.actionBar + skill.pullBar);
        notes.push(`拉条+${skill.pullBar}%`);
      }
      if (skill.applyBuff === 'atk_up') {
        t.buffs.atkUp = 2;
        notes.push('攻↑');
      }
      if (skill.applyBuff === 'spd_up') {
        t.buffs.spdUp = 2;
        notes.push('速↑');
      }
      floating[t.uid] = notes.join(' ');
    }
  }

  if (skill.targetType === 'ally_all' || skill.targetType === 'self' || skill.targetType === 'ally_single') {
    logs.push({
      id: `buff_${Date.now()}_${Math.random()}`,
      text: `${actor.name}施展【${skill.name}】，${skill.desc}`,
      tone: 'heal',
    });
  }

  if (actor.side === 'ally') {
    if (skill.gainFire) {
      spiritFire = Math.min(battle.maxSpiritFire, spiritFire + skill.gainFire);
    }
    if (skill.fireCost === 0 && battle.activePerks?.includes('perk_fast_charge') && Math.random() < 0.6) {
      spiritFire = Math.min(battle.maxSpiritFire, spiritFire + 1);
    }
    fireProgress += 1;
    if (fireProgress >= 5) {
      fireProgress = 0;
      const bonus = Math.min(5, 3 + Math.floor(roundNumber / 2));
      spiritFire = Math.min(battle.maxSpiritFire, spiritFire + bonus);
      roundNumber += 1;
      logs.push({
        id: `fire_${Date.now()}`,
        text: `星火阵满格运转！全队回复 +${bonus} 点星火（当前 ${spiritFire}/${battle.maxSpiritFire}）。`,
        tone: 'system',
      });
    }
  }

  if (actor.buffs.atkUp > 0) actor.buffs.atkUp -= 1;
  if (actor.buffs.spdUp > 0) actor.buffs.spdUp -= 1;
  if (actor.debuffs.defDown > 0) actor.debuffs.defDown -= 1;
  if (actor.debuffs.slow > 0) actor.debuffs.slow -= 1;
  if (actor.debuffs.bleed > 0) actor.debuffs.bleed -= 1;

  const outcome = checkBattleOutcome(units);
  const lastCast: CombatCastEvent = {
    id: Date.now() + Math.random(),
    actorUid: actor.uid,
    actorName: actor.name,
    actorSide: actor.side,
    skillName: skill.name,
    vfx,
    targetUids: targets.map((t) => t.uid),
  };

  const settled: CombatBattleState = {
    ...battle,
    units,
    spiritFire,
    fireProgress,
    roundNumber,
    status: outcome,
    logs: logs.slice(-24),
    lastHitUid,
    lastFloatingText: floating,
    lastCast,
    activeUnitUid: null,
  };

  if (outcome !== 'ongoing') {
    settled.logs.push({
      id: `end_${Date.now()}`,
      text: outcome === 'victory' ? '剑鸣星落，斗法大胜！' : '灵力耗竭，暂且撤回宗门调息。',
      tone: 'system',
    });
    return { next: settled, vfx };
  }

  return { next: advanceActionBarToNextTurn(settled), vfx };
}

export function pickEnemySkill(actor: CombatUnit): CombatSkill {
  if (actor.skills.length > 1 && Math.random() < 0.45) {
    return actor.skills[1];
  }
  return actor.skills[0];
}
