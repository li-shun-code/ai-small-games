import type { ElementType, OriginId, PhaseType, SpiritRootId } from '../types';

export interface RealmDef {
  index: number;
  name: string;
  baseMaxCultivation: number;
  lifespanGain: number;
  baseHp: number;
  baseMp: number;
  baseAtk: number;
  baseDef: number;
  hpMult: number;
  atkMult: number;
  titlePrefix: string;
}

export const REALM_STAGES = ['初期', '中期', '后期', '圆满'] as const;

export const PHASE_LABELS: Record<PhaseType, string> = {
  early: '初入仙途',
  mid: '声名鹊起',
  late: '问道九霄',
};

export const REALMS: RealmDef[] = [
  { index: 0, name: '炼气', baseMaxCultivation: 160, lifespanGain: 0, baseHp: 140, baseMp: 70, baseAtk: 24, baseDef: 10, hpMult: 1.0, atkMult: 1.0, titlePrefix: '外门杂役' },
  { index: 1, name: '筑基', baseMaxCultivation: 360, lifespanGain: 60, baseHp: 420, baseMp: 180, baseAtk: 68, baseDef: 32, hpMult: 2.6, atkMult: 2.4, titlePrefix: '内门真传' },
  { index: 2, name: '金丹', baseMaxCultivation: 640, lifespanGain: 150, baseHp: 960, baseMp: 380, baseAtk: 145, baseDef: 72, hpMult: 5.5, atkMult: 5.0, titlePrefix: '星台真君' },
  { index: 3, name: '元婴', baseMaxCultivation: 1020, lifespanGain: 300, baseHp: 1900, baseMp: 720, baseAtk: 280, baseDef: 140, hpMult: 11.0, atkMult: 9.5, titlePrefix: '太素老祖' },
  { index: 4, name: '化神', baseMaxCultivation: 1500, lifespanGain: 500, baseHp: 3400, baseMp: 1200, baseAtk: 480, baseDef: 240, hpMult: 20.0, atkMult: 17.0, titlePrefix: '九霄星主' },
];

export const ORIGIN_DEFS: Record<
  OriginId,
  {
    id: OriginId;
    name: string;
    subtitle: string;
    desc: string;
    bonusText: string;
    initialStones: number;
    initialMindset: number;
    initialCultivation: number;
    initialAlignment: { righteous: number; cunning: number; romantic: number };
  }
> = {
  sect_servant: {
    id: 'sect_servant',
    name: '废脉外门杂役',
    subtitle: '惨淡起步 · 隐忍蓄势',
    desc: '三年前遭同门暗算夺走筑基机缘，灵脉受损贬为劈柴挑水杂役，怀揣一块残缺古玉盘受尽白眼。',
    bonusText: '初始灵石 20 · 开局经脉暗伤 · 残缺伪灵根',
    initialStones: 20,
    initialMindset: 58,
    initialCultivation: 5,
    initialAlignment: { righteous: 6, cunning: 2, romantic: 0 },
  },
  humble_rogue: {
    id: 'humble_rogue',
    name: '带伤寒门散修',
    subtitle: '九死一生 · 机变求存',
    desc: '山野逃亡身中寒毒暗伤，散尽家财勉强拜入外门求一线生机，深谙江湖人心险恶。',
    bonusText: '初始灵石 30 · 开局经脉暗伤 · 残缺伪灵根',
    initialStones: 30,
    initialMindset: 55,
    initialCultivation: 10,
    initialAlignment: { righteous: 0, cunning: 8, romantic: 2 },
  },
  clan_branch: {
    id: 'clan_branch',
    name: '破落世家旁支',
    subtitle: '族灭被逐 · 血仇在心',
    desc: '昔日仙族覆灭后被逐出族谱，身无长物，仅靠祖传残缺太素星盘残玉流落外门苟活。',
    bonusText: '初始灵石 25 · 开局经脉暗伤 · 残缺伪灵根',
    initialStones: 25,
    initialMindset: 60,
    initialCultivation: 8,
    initialAlignment: { righteous: 2, cunning: 4, romantic: 6 },
  },
};

export const ORIGINS: Record<
  OriginId,
  (typeof ORIGIN_DEFS)[OriginId] & { spiritStones: number; mindset: number }
> = {
  sect_servant: {
    ...ORIGIN_DEFS.sect_servant,
    spiritStones: ORIGIN_DEFS.sect_servant.initialStones,
    mindset: ORIGIN_DEFS.sect_servant.initialMindset,
  },
  humble_rogue: {
    ...ORIGIN_DEFS.humble_rogue,
    spiritStones: ORIGIN_DEFS.humble_rogue.initialStones,
    mindset: ORIGIN_DEFS.humble_rogue.initialMindset,
  },
  clan_branch: {
    ...ORIGIN_DEFS.clan_branch,
    spiritStones: ORIGIN_DEFS.clan_branch.initialStones,
    mindset: ORIGIN_DEFS.clan_branch.initialMindset,
  },
};

export const SPIRIT_ROOT_DEFS: Record<
  SpiritRootId,
  {
    id: SpiritRootId;
    name: string;
    element: ElementType;
    desc: string;
    bonusText: string;
    cultivationMult: number;
    combatAtkMult: number;
  }
> = {
  sword: {
    id: 'sword',
    name: '庚金剑脉（残）',
    element: 'metal',
    desc: '天生锐金剑骨，虽开局残缺滞涩，洗髓重铸后攻伐无双。',
    bonusText: '金属性 · 攻伐 +10%',
    cultivationMult: 1.0,
    combatAtkMult: 1.1,
  },
  fire_wood: {
    id: 'fire_wood',
    name: '丹木灵脉（残）',
    element: 'wood',
    desc: '木火相生，亲近百草与丹火，炼丹控火与气血续航占优。',
    bonusText: '木属性 · 炼丹与吐纳亲和',
    cultivationMult: 1.05,
    combatAtkMult: 1.0,
  },
  thunder: {
    id: 'thunder',
    name: '玄水雷脉（残）',
    element: 'water',
    desc: '灵力绵长，日后渡劫洗髓有极大机缘觉醒稀有雷灵根。',
    bonusText: '水属性 · 灵力绵长',
    cultivationMult: 1.02,
    combatAtkMult: 1.05,
  },
  chaos: {
    id: 'chaos',
    name: '太素星脉（残）',
    element: 'earth',
    desc: '与怀中残缺太素星盘隐隐共鸣，前期最难引气，启封后成长无限。',
    bonusText: '土属性 · 后期星盘契合极高',
    cultivationMult: 0.96,
    combatAtkMult: 1.04,
  },
};

export const SPIRIT_ROOTS: Record<
  SpiritRootId,
  (typeof SPIRIT_ROOT_DEFS)[SpiritRootId] & { speedBonus: number; cultivationBonus: number }
> = {
  sword: { ...SPIRIT_ROOT_DEFS.sword, speedBonus: 12, cultivationBonus: SPIRIT_ROOT_DEFS.sword.cultivationMult },
  fire_wood: { ...SPIRIT_ROOT_DEFS.fire_wood, speedBonus: 8, cultivationBonus: SPIRIT_ROOT_DEFS.fire_wood.cultivationMult },
  thunder: { ...SPIRIT_ROOT_DEFS.thunder, speedBonus: 15, cultivationBonus: SPIRIT_ROOT_DEFS.thunder.cultivationMult },
  chaos: { ...SPIRIT_ROOT_DEFS.chaos, speedBonus: 10, cultivationBonus: SPIRIT_ROOT_DEFS.chaos.cultivationMult },
};

export const REALM_LOCATIONS: string[] = [
  '太素星台',
  '百草悬圃',
  '剑雪峰',
  '云崖夜市',
  '天机器阁',
  '观星秘阁',
  '绯月大殿',
];

export function formatRealmLabel(realmIndex: number, realmStage: number): string {
  const r = REALMS[Math.min(REALMS.length - 1, Math.max(0, realmIndex))];
  const stage = REALM_STAGES[Math.min(REALM_STAGES.length - 1, Math.max(0, realmStage))];
  return `${r.name}${stage}`;
}

export const getRealmDisplay = formatRealmLabel;

export function getMaxCultivationFor(realmIndex: number, realmStage: number): number {
  const r = REALMS[Math.min(REALMS.length - 1, Math.max(0, realmIndex))];
  return Math.round(r.baseMaxCultivation * (1 + realmStage * 0.35));
}

export const getStageMaxCultivation = getMaxCultivationFor;

export function formatRelationTier(relation: number): { label: string; colorClass: string } {
  if (relation >= 85) return { label: '生死相托', colorClass: 'text-rose-300' };
  if (relation >= 60) return { label: '倾心相许', colorClass: 'text-amber-300' };
  if (relation >= 35) return { label: '互生信任', colorClass: 'text-emerald-300' };
  if (relation >= 15) return { label: '略有印象', colorClass: 'text-sky-300' };
  if (relation >= -10) return { label: '陌生冷淡', colorClass: 'text-slate-300' };
  return { label: '心生嫌隙', colorClass: 'text-red-400' };
}

export function getRelationStageLabel(
  relation: number,
  isRomance?: boolean,
  daoCompanion?: boolean,
): { label: string; tone: 'enemy' | 'neutral' | 'warm' | 'bond' } {
  if (daoCompanion) return { label: '结契道侣', tone: 'bond' };
  if (relation >= 85) return { label: isRomance ? '生死相托' : '生死之交', tone: 'bond' };
  if (relation >= 60) return { label: isRomance ? '倾心相许' : '莫逆之交', tone: 'bond' };
  if (relation >= 35) return { label: '互生信任', tone: 'warm' };
  if (relation >= 15) return { label: '略有印象', tone: 'warm' };
  if (relation >= -10) return { label: '陌生冷淡', tone: 'neutral' };
  return { label: '心生嫌隙', tone: 'enemy' };
}
