import { CHARACTER_DEFS } from '../data/characters';
import {
  EQUIPMENT_CATALOG,
  SPIRIT_ROOT_TIERS,
  TECHNIQUE_CATALOG,
} from '../data/cultivationSystems';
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

export interface DerivedPlayerStats {
  maxHp: number;
  maxMp: number;
  atk: number;
  def: number;
  spd: number;
  critRate: number;
  cultSpeedMult: number;
}

export function computePlayerCombatStats(state: XiuxianSaveState): DerivedPlayerStats {
  const p = state.player;
  const realm = REALMS[Math.min(p.realmIndex, REALMS.length - 1)] ?? REALMS[0];
  const root = SPIRIT_ROOTS[p.spiritRoot] ?? SPIRIT_ROOTS.sword;
  const rootTier = SPIRIT_ROOT_TIERS[p.spiritRootTier ?? 'flawed'] ?? SPIRIT_ROOT_TIERS.flawed;
  const perks = p.destinyPerks ?? [];

  const stageScale = 1 + p.realmStage * 0.14;
  let maxHp = Math.round((realm.baseHp ?? 680) * stageScale);
  let maxMp = Math.round((realm.baseMp ?? 160) * stageScale);
  let atk = Math.round((realm.baseAtk ?? 85) * stageScale);
  let def = Math.round((realm.baseDef ?? 45) * stageScale);
  let spd = 108 + root.speedBonus + p.realmIndex * 5;
  let critRate = 0.14 + p.mindset * 0.001 + rootTier.combatBonusPct * 0.002;
  let atkPct = rootTier.combatBonusPct;
  let spdPct = 0;
  let cultSpeedMult = root.cultivationBonus * rootTier.cultSpeedMult;

  // 4槽装备 + 强化等级 (+1~+9，每级 +10% 装备基础值)
  const equipped = p.equippedGear ?? {};
  const enhanceMap = p.gearEnhanceLevels ?? {};
  for (const gearId of Object.values(equipped)) {
    if (!gearId) continue;
    const g = EQUIPMENT_CATALOG[gearId];
    if (!g) continue;
    const enhLv = enhanceMap[g.slot] ?? 0;
    const enhMult = 1 + enhLv * 0.12;
    maxHp += Math.round((g.hpBonus ?? 0) * enhMult);
    maxMp += Math.round((g.mpBonus ?? 0) * enhMult);
    atk += Math.round((g.atkBonus ?? 0) * enhMult);
    def += Math.round((g.defBonus ?? 0) * enhMult);
    spd += Math.round((g.spdBonus ?? 0) * enhMult);
    critRate += (g.critBonus ?? 0) / 100;
  }

  // 主修心法与装配战技
  const techLevels = p.techniqueLevels ?? {};
  if (p.mainMethodId && TECHNIQUE_CATALOG[p.mainMethodId]) {
    const m = TECHNIQUE_CATALOG[p.mainMethodId];
    const lv = techLevels[m.id] ?? 1;
    const lvMult = 1 + (lv - 1) * 0.18;
    maxHp += Math.round((m.hpBonus ?? 0) * lvMult);
    maxMp += Math.round((m.mpBonus ?? 0) * lvMult);
    atk += Math.round((m.atkBonus ?? 0) * lvMult);
    def += Math.round((m.defBonus ?? 0) * lvMult);
    cultSpeedMult *= m.cultSpeedMult ?? 1;
  }
  for (const sid of p.battleSkillIds ?? []) {
    const sk = TECHNIQUE_CATALOG[sid];
    if (!sk) continue;
    const lv = techLevels[sk.id] ?? 1;
    atk += Math.round((sk.atkBonus ?? 0) * (1 + (lv - 1) * 0.15));
    def += Math.round((sk.defBonus ?? 0) * (1 + (lv - 1) * 0.15));
  }

  // 本命词条
  if (perks.includes('perk_heart_seal')) {
    spdPct += 15;
    critRate += 0.15;
  }
  if (perks.includes('perk_ten_li_sword')) {
    atkPct += 18;
  }

  // 本命星盘法宝与妖兽核心
  if (state.natalArtifact) {
    maxHp += (state.natalArtifact.forgeLevel - 1) * 45;
    atkPct += ((state.natalArtifact.firmwareLevel ?? state.natalArtifact.spiritLevel ?? 1) - 1) * 5;
    for (const cid of state.natalArtifact.equippedCores) {
      const core = ARTIFACT_CORE_BY_ID[cid];
      if (core) {
        atkPct += core.atkBonusPct;
        critRate += core.critBonusPct / 100;
        maxHp += core.hpBonus;
      }
    }
  }

  // 灵宠随行加成
  if (state.activePetId) {
    const petDef = PET_BY_ID[state.activePetId as keyof typeof PET_BY_ID];
    const petRt = state.pets?.[state.activePetId];
    if (petDef && petRt?.unlocked) {
      const stageMult = 1 + (petRt.evolutionStage - 1) * 0.25;
      atkPct += Math.round(petDef.combatBonus.atkPct * stageMult);
      critRate += (petDef.combatBonus.critPct * stageMult) / 100;
      maxHp += Math.round(petDef.combatBonus.hpBonus * stageMult);
    }
  }

  // 奇遇开挂增益
  if (state.worldFlags.cheat_astrolabe_blood) {
    atkPct += 15;
    cultSpeedMult *= 1.25;
  }
  if (state.worldFlags.cheat_sword_tomb_body) {
    atkPct += 25;
    critRate += 0.12;
  }

  // 开局经脉暗伤减益（治愈后消除）
  if (p.hasMeridianInjury) {
    maxHp = Math.round(maxHp * 0.78);
    atk = Math.round(atk * 0.78);
    def = Math.round(def * 0.78);
  }

  atk = Math.round(atk * (1 + atkPct / 100));
  spd = Math.round(spd * (1 + spdPct / 100));

  return {
    maxHp: Math.max(200, maxHp),
    maxMp: Math.max(80, maxMp),
    atk: Math.max(35, atk),
    def: Math.max(18, def),
    spd: Math.max(80, spd),
    critRate: Math.min(0.95, Math.max(0.05, critRate)),
    cultSpeedMult,
  };
}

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
  realmSuppressionGap: number;
}

export interface CombatBuffOptions {
  atkBonusPct?: number;
  enemyDefDown?: boolean;
}

const DEFAULT_PLAYER_SKILLS: CombatSkill[] = [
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
    powerRatio: 1.62,
    vfx: 'ultimate',
    desc: '引动星盘共鸣，星陨横扫敌方全体，造成高额群体爆发！',
  },
];

function buildPlayerSkills(state: XiuxianSaveState): CombatSkill[] {
  const skills: CombatSkill[] = [DEFAULT_PLAYER_SKILLS[0]];
  const techLevels = state.player.techniqueLevels ?? {};
  const equippedIds = state.player.battleSkillIds ?? [];
  for (const tid of equippedIds) {
    const t = TECHNIQUE_CATALOG[tid];
    if (!t || t.kind !== 'battle_skill') continue;
    const lv = techLevels[tid] ?? 1;
    const powerRatio = (t.powerRatio ?? 1.25) + (lv - 1) * 0.14;
    skills.push({
      id: `tech_${t.id}`,
      name: t.name,
      fireCost: t.tier === 'mortal' ? 1 : t.tier === 'yellow' ? 2 : 3,
      targetType: t.tier === 'earth' || t.tier === 'heaven' ? 'enemy_all' : 'enemy_single',
      powerRatio,
      vfx: t.element === 'fire' ? 'flame' : t.tier === 'heaven' ? 'ultimate' : 'slash',
      desc: `${t.desc}（Lv.${lv}，倍率 ${(powerRatio * 100).toFixed(0)}%）`,
    });
  }
  while (skills.length < 3) {
    skills.push(DEFAULT_PLAYER_SKILLS[skills.length]);
  }
  return skills.slice(0, 3);
}

export function createCombatBattle(
  state: XiuxianSaveState,
  encounter: CombatEncounterDef,
  assistIds: CharacterId[],
  options?: CombatBuffOptions,
): CombatBattleState {
  const realm = REALMS[Math.min(state.player.realmIndex, REALMS.length - 1)] ?? REALMS[0];
  const perks = state.player.destinyPerks ?? [];
  const derived = computePlayerCombatStats(state);

  // 严格境界压制：挑战高阶 Boss 时敌方获得巨额灵压增幅，低境界强打必遭秒杀/重创
  const realmSuppressionGap = Math.max(0, encounter.recommendedRealm - state.player.realmIndex);
  const enemyAtkSuppressMult = realmSuppressionGap > 0 ? 1 + realmSuppressionGap * 1.45 : 1;
  const enemyHpSuppressMult = realmSuppressionGap > 0 ? 1 + realmSuppressionGap * 0.65 : 1;

  const bonusAtkPct = options?.atkBonusPct ?? 0;
  let bonusStartFire = perks.includes('perk_heart_seal') ? 2 : 0;
  if (state.activePetId) {
    const petDef = PET_BY_ID[state.activePetId as keyof typeof PET_BY_ID];
    if (petDef) bonusStartFire += petDef.combatBonus.startFire ?? 0;
  }

  const atkMultOpt = 1 + bonusAtkPct / 100;
  const currentHp =
    typeof state.player.hp === 'number' && state.player.hp > 0
      ? Math.min(derived.maxHp, Math.max(Math.round(derived.maxHp * 0.25), state.player.hp))
      : derived.maxHp;

  const playerUnit: CombatUnit = {
    uid: 'ally_player',
    side: 'ally',
    name: state.player.name,
    title: `${realm.name}修士`,
    avatarLabel: state.player.name.slice(0, 1) || '道',
    maxHp: derived.maxHp,
    hp: currentHp,
    shield: 0,
    atk: Math.round(derived.atk * atkMultOpt),
    def: derived.def,
    spd: derived.spd,
    critRate: derived.critRate,
    actionBar: 35,
    buffs: { atkUp: 0, spdUp: 0 },
    debuffs: { defDown: 0, slow: 0, bleed: 0 },
    skills: buildPlayerSkills(state),
    alive: true,
  };

  const allyUnits: CombatUnit[] = [playerUnit];

  for (const cid of assistIds.slice(0, 2)) {
    const def = CHARACTER_DEFS[cid];
    const rt = state.characters[cid];
    if (!def || !rt) continue;
    const relationMult = 1 + Math.max(0, rt.relation) * 0.004 + (rt.daoCompanion ? 0.15 : 0);
    const cp = def.combatProfile;
    const maxHp = Math.round(cp.baseHp * realm.hpMult * relationMult);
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
      atk: Math.round(cp.baseAtk * realm.atkMult * relationMult * atkMultOpt),
      def: Math.round(cp.baseDef * realm.hpMult * 0.85),
      spd: Math.round(cp.baseSpd),
      critRate: Math.min(0.95, cp.critRate + (rt.daoCompanion ? 0.12 : 0)),
      actionBar: 25,
      buffs: { atkUp: 0, spdUp: 0 },
      debuffs: { defDown: 0, slow: 0, bleed: 0 },
      skills: cp.skills,
      alive: true,
    });
  }

  const enemyUnits: CombatUnit[] = encounter.enemies.map((e, idx) => {
    const scaledMaxHp = Math.round(
      e.maxHp * enemyHpSuppressMult * (options?.enemyDefDown ? 0.75 : 1),
    );
    return {
      uid: `enemy_${e.id}_${idx}`,
      side: 'enemy',
      name: e.name,
      title: e.title,
      avatarUrl: e.avatarUrl,
      avatarLabel: e.avatarLabel,
      maxHp: scaledMaxHp,
      hp: scaledMaxHp,
      shield: 0,
      atk: Math.round(e.atk * enemyAtkSuppressMult),
      def: options?.enemyDefDown ? Math.round(e.def * 0.75) : e.def,
      spd: e.spd + realmSuppressionGap * 12,
      critRate: 0.12 + realmSuppressionGap * 0.12,
      actionBar: 15 + realmSuppressionGap * 20,
      buffs: { atkUp: 0, spdUp: 0 },
      debuffs: { defDown: options?.enemyDefDown ? 3 : 0, slow: 0, bleed: 0 },
      skills: e.skills,
      alive: true,
    };
  });

  const startFire = Math.min(8, 3 + bonusStartFire);
  const initLogs: CombatLogEntry[] = [
    {
      id: 'init',
      text: `【${encounter.title}】斗法开启！全队共享初始 ${startFire} 点星火${bonusAtkPct > 0 ? `（增益攻击 +${bonusAtkPct}%）` : ''}。`,
      tone: 'system',
    },
  ];

  if (realmSuppressionGap > 0) {
    initLogs.push({
      id: 'realm_suppress',
      text: `【境界压制警告】敌方境界高出你 ${realmSuppressionGap} 重！威压如山，敌方伤害暴涨、我方攻势大幅削弱，建议先闭关破境或刷低阶妖兽积攒实力！`,
      tone: 'enemy',
    });
  }

  const initial: CombatBattleState = {
    encounter,
    units: [...allyUnits, ...enemyUnits],
    spiritFire: startFire,
    maxSpiritFire: 8,
    fireProgress: 0,
    roundNumber: 1,
    activeUnitUid: null,
    status: 'ongoing',
    logs: initLogs,
    lastHitUid: null,
    lastFloatingText: {},
    lastCast: null,
    activePerks: perks,
    realmSuppressionGap,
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
  rng: () => number = Math.random,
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
  // 境界压制导致我方对高境界敌人的伤害大幅衰减
  const allySuppressScale =
    actor.side === 'ally' && battle.realmSuppressionGap > 0
      ? Math.max(0.18, 1 - battle.realmSuppressionGap * 0.42)
      : 1;

  for (const t of targets) {
    if (skill.targetType === 'enemy_single' || skill.targetType === 'enemy_all') {
      const effDef = t.def * (t.debuffs.defDown > 0 ? 0.65 : 1);
      const raw = Math.max(
        18,
        atkVal * skill.powerRatio * allySuppressScale * (300 / (300 + effDef)),
      );
      const isCrit = rng() < actor.critRate;
      const dmg = Math.round(raw * (isCrit ? 1.55 : 1) * (0.94 + rng() * 0.12));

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
    if (skill.fireCost === 0 && battle.activePerks?.includes('perk_fast_charge') && rng() < 0.6) {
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
    id: Date.now() + rng(),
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
      text:
        outcome === 'victory'
          ? '剑鸣星落，斗法大胜！'
          : battle.realmSuppressionGap > 0
            ? '修为悬殊，你被高阶威压震成重伤，被迫退回宗门闭关疗伤！'
            : '气血耗竭，暂且撤回宗门调息。',
      tone: 'system',
    });
    return { next: settled, vfx };
  }

  return { next: advanceActionBarToNextTurn(settled), vfx };
}

/** 可复现伪随机数生成器（Mulberry32），用于稳定战斗模拟与数值回归测试 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickEnemySkill(actor: CombatUnit, rng: () => number = Math.random): CombatSkill {
  if (actor.skills.length > 1 && rng() < 0.45) {
    return actor.skills[1];
  }
  return actor.skills[0];
}
