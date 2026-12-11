import type {
  CauldronTier,
  CharacterId,
  ElementType,
  EquipmentSlot,
  FactionType,
  QualityTier,
  SceneId,
  SpiritRootTier,
} from '../types';

export type EquipSlot = EquipmentSlot;
export type CauldronId = CauldronTier;
export type MasterId = string;

export interface ElementDef {
  id: ElementType;
  name: string;
  color: string;
  counters: ElementType[];
  desc: string;
}

export const ELEMENT_DEFS: Record<ElementType, ElementDef> = {
  metal: { id: 'metal', name: '金', color: '#fbbf24', counters: ['wood'], desc: '锋锐破甲，克制木系' },
  wood: { id: 'wood', name: '木', color: '#34d399', counters: ['earth'], desc: '生机绵长，克制土系' },
  water: { id: 'water', name: '水', color: '#38bdf8', counters: ['fire'], desc: '灵流不息，克制火系' },
  fire: { id: 'fire', name: '火', color: '#f97316', counters: ['metal'], desc: '炽烈焚伤，克制金系' },
  earth: { id: 'earth', name: '土', color: '#d97706', counters: ['water'], desc: '厚重镇岳，克制水系' },
  thunder: { id: 'thunder', name: '雷', color: '#a855f7', counters: ['water', 'wood'], desc: '稀有变异雷灵，破防高爆' },
  ice: { id: 'ice', name: '冰', color: '#67e8f9', counters: ['fire', 'earth'], desc: '稀有变异冰灵，寒封护体' },
  star: { id: 'star', name: '星辰', color: '#facc15', counters: ['metal', 'wood', 'water', 'fire', 'earth'], desc: '太古变异星辰灵体，百法皆融' },
};

export interface SpiritRootTierDef {
  id: SpiritRootTier;
  name: string;
  cultivationMult: number;
  cultSpeedMult: number;
  combatBonusPct: number;
  breakthroughBonus: number;
  color: string;
  desc: string;
}

export const SPIRIT_ROOT_TIERS: Record<SpiritRootTier, SpiritRootTierDef> = {
  flawed: {
    id: 'flawed',
    name: '残缺伪灵根',
    cultivationMult: 0.7,
    cultSpeedMult: 0.7,
    combatBonusPct: 0,
    breakthroughBonus: -10,
    color: '#94a3b8',
    desc: '灵脉驳杂受损，初期吐纳极为迟缓，须寻洗髓奇遇逆天改命。',
  },
  mixed: {
    id: 'mixed',
    name: '五灵杂根',
    cultivationMult: 1.0,
    cultSpeedMult: 1.0,
    combatBonusPct: 5,
    breakthroughBonus: 0,
    color: '#cbd5e1',
    desc: '勉强恢复常人修仙水准，仍需勤修苦练。',
  },
  true: {
    id: 'true',
    name: '三系真灵根',
    cultivationMult: 1.4,
    cultSpeedMult: 1.4,
    combatBonusPct: 12,
    breakthroughBonus: 10,
    color: '#34d399',
    desc: '宗门内门弟子资质，引气入体顺畅许多。',
  },
  earth: {
    id: 'earth',
    name: '双系地灵根',
    cultivationMult: 1.8,
    cultSpeedMult: 1.8,
    combatBonusPct: 22,
    breakthroughBonus: 20,
    color: '#38bdf8',
    desc: '洗髓改命后的天骄资质，功法共鸣显著增强。',
  },
  celestial_star: {
    id: 'celestial_star',
    name: '变异星辰灵体',
    cultivationMult: 2.5,
    cultSpeedMult: 2.5,
    combatBonusPct: 38,
    breakthroughBonus: 35,
    color: '#facc15',
    desc: '太素星盘与古修洗髓池铸就的绝世道体，百法无阻、越阶克敌。',
  },
};

export const QUALITY_LABELS: Record<QualityTier, { label: string; color: string }> = {
  mortal: { label: '凡品', color: '#94a3b8' },
  spirit: { label: '灵品', color: '#34d399' },
  xuan: { label: '玄品', color: '#38bdf8' },
  earth: { label: '地品', color: '#c084fc' },
  heaven: { label: '天品', color: '#fbbf24' },
};

export interface EquipmentDef {
  id: string;
  name: string;
  slot: EquipmentSlot;
  quality: QualityTier;
  price: number;
  atkBonus: number;
  defBonus: number;
  hpBonus: number;
  mpBonus: number;
  spdBonus?: number;
  critBonus: number;
  desc: string;
}

export const EQUIPMENT_DEFS: EquipmentDef[] = [
  // 主手法器
  { id: 'eq_rust_sword', name: '锈蚀铁剑', slot: 'weapon', quality: 'mortal', price: 0, atkBonus: 6, defBonus: 0, hpBonus: 0, mpBonus: 0, spdBonus: 0, critBonus: 0, desc: '外门杂役领用的旧铁剑，锋刃斑驳，聊胜于无。' },
  { id: 'eq_qingshuang_sword', name: '青霜灵剑', slot: 'weapon', quality: 'spirit', price: 140, atkBonus: 22, defBonus: 4, hpBonus: 0, mpBonus: 10, spdBonus: 4, critBonus: 4, desc: '百炼青钢淬入寒霜灵液，出剑带清冽霜芒。' },
  { id: 'eq_thunder_spear', name: '紫电玄枪', slot: 'weapon', quality: 'xuan', price: 320, atkBonus: 48, defBonus: 8, hpBonus: 20, mpBonus: 20, spdBonus: 8, critBonus: 8, desc: '玄铁融雷纹锻造，挥刺之间暗藏奔雷破甲之力。' },
  { id: 'eq_star_meteor_sword', name: '太素星陨剑', slot: 'weapon', quality: 'earth', price: 680, atkBonus: 92, defBonus: 16, hpBonus: 45, mpBonus: 35, spdBonus: 12, critBonus: 14, desc: '剑冢遗刻赐下的地品神兵，引动星辉斩破万邪。' },
  { id: 'eq_zhancheng_immortal', name: '斩尘仙剑', slot: 'weapon', quality: 'heaven', price: 1400, atkBonus: 155, defBonus: 28, hpBonus: 80, mpBonus: 60, spdBonus: 18, critBonus: 20, desc: '传说级天品道剑，一剑出而星河俯首。' },
  // 护身法衣
  { id: 'eq_servant_robe', name: '破旧杂役袍', slot: 'armor', quality: 'mortal', price: 0, atkBonus: 0, defBonus: 5, hpBonus: 15, mpBonus: 0, spdBonus: 0, critBonus: 0, desc: '洗得发白的粗布道袍，仅能遮挡山间寒风。' },
  { id: 'eq_cloud_robe', name: '云纹青衫', slot: 'armor', quality: 'spirit', price: 130, atkBonus: 0, defBonus: 18, hpBonus: 55, mpBonus: 15, spdBonus: 3, critBonus: 0, desc: '内门常服，内绣聚灵护心纹。' },
  { id: 'eq_xuan_armor', name: '玄甲护心衣', slot: 'armor', quality: 'xuan', price: 310, atkBonus: 6, defBonus: 40, hpBonus: 120, mpBonus: 25, spdBonus: 5, critBonus: 2, desc: '烬火锻庭以玄铁丝织就的贴身软甲，御敌极稳。' },
  { id: 'eq_taixu_robe', name: '太虚流霞袍', slot: 'armor', quality: 'earth', price: 650, atkBonus: 12, defBonus: 78, hpBonus: 240, mpBonus: 50, spdBonus: 8, critBonus: 5, desc: '星纱织成的地品仙衣，万法难侵。' },
  { id: 'eq_jiuxiao_immortal_robe', name: '九霄霓裳仙衣', slot: 'armor', quality: 'heaven', price: 1350, atkBonus: 24, defBonus: 132, hpBonus: 420, mpBonus: 95, spdBonus: 14, critBonus: 8, desc: '织入九霄云霞与天蚕灵丝的天品道袍，万劫雷火难伤分毫。' },
  // 灵佩护符
  { id: 'eq_cracked_jade', name: '碎玉平安扣', slot: 'talisman', quality: 'mortal', price: 0, atkBonus: 0, defBonus: 2, hpBonus: 10, mpBonus: 10, spdBonus: 1, critBonus: 1, desc: '一枚带着裂痕的凡玉，寄托微末心安。' },
  { id: 'eq_spirit_pendant', name: '聚灵玉佩', slot: 'talisman', quality: 'spirit', price: 120, atkBonus: 5, defBonus: 8, hpBonus: 30, mpBonus: 35, spdBonus: 4, critBonus: 4, desc: '温润青玉，可稳固气海灵力回复。' },
  { id: 'eq_lotus_talisman', name: '青莲护神符', slot: 'talisman', quality: 'xuan', price: 290, atkBonus: 14, defBonus: 18, hpBonus: 65, mpBonus: 65, spdBonus: 7, critBonus: 9, desc: '观星秘阁祭炼的护神灵符，大幅增强暴击与神识抗性。' },
  { id: 'eq_star_soul_pendant', name: '太古星魂佩', slot: 'talisman', quality: 'earth', price: 620, atkBonus: 28, defBonus: 32, hpBonus: 120, mpBonus: 110, spdBonus: 10, critBonus: 15, desc: '星辰核心雕琢而成，灵力源源不绝。' },
  { id: 'eq_hundun_dao_talisman', name: '混沌太初道符', slot: 'talisman', quality: 'heaven', price: 1280, atkBonus: 48, defBonus: 52, hpBonus: 200, mpBonus: 180, spdBonus: 15, critBonus: 22, desc: '上古大能以混沌道纹镌刻的天品护符，神识如海、心魔不侵。' },
  // 随身异宝
  { id: 'eq_star_disk_broken', name: '残缺太素星盘', slot: 'relic', quality: 'mortal', price: 0, atkBonus: 2, defBonus: 2, hpBonus: 10, mpBonus: 10, spdBonus: 1, critBonus: 2, desc: '布满裂纹的神秘古玉盘，似在等待鲜血与机缘启封。' },
  { id: 'eq_star_disk_awake', name: '启封太素星盘', slot: 'relic', quality: 'earth', price: 0, atkBonus: 35, defBonus: 25, hpBonus: 100, mpBonus: 80, spdBonus: 10, critBonus: 12, desc: '饮血启封后的上古异宝，吐纳翻倍、洞悉破绽与秘宝。' },
  { id: 'eq_poison_bead', name: '辟毒灵珠', slot: 'relic', quality: 'xuan', price: 260, atkBonus: 10, defBonus: 22, hpBonus: 90, mpBonus: 40, spdBonus: 4, critBonus: 4, desc: '百毒不侵的碧绿异珠，深林寒潭探索利器。' },
  { id: 'eq_xinghe_seal', name: '太素星河印', slot: 'relic', quality: 'heaven', price: 1450, atkBonus: 62, defBonus: 45, hpBonus: 180, mpBonus: 140, spdBonus: 16, critBonus: 18, desc: '凝聚九霄星轨本源的天品掌宗大印，举手投足皆带山海灵压。' },
];

export const EQUIPMENT_BY_ID: Record<string, EquipmentDef> = EQUIPMENT_DEFS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, EquipmentDef>,
);

export const EQUIPMENT_CATALOG: Record<string, EquipmentDef> = EQUIPMENT_BY_ID;

export interface TechniqueDef {
  id: string;
  name: string;
  kind: 'main_method' | 'battle_skill';
  element: ElementType;
  quality: QualityTier;
  tier: 'mortal' | 'yellow' | 'xuan' | 'earth' | 'heaven';
  minRealm: number;
  price: number;
  costStones: number;
  mpCost: number;
  powerRatio: number;
  cultivationBonusPct?: number;
  cultSpeedMult?: number;
  atkBonus?: number;
  hpBonus?: number;
  mpBonus?: number;
  defBonus?: number;
  desc: string;
}

export const TECHNIQUE_DEFS: TechniqueDef[] = [
  // 主修心法
  { id: 'tech_basic_qi', name: '残缺引气诀', kind: 'main_method', element: 'earth', quality: 'mortal', tier: 'mortal', minRealm: 0, price: 0, costStones: 0, mpCost: 0, powerRatio: 1.0, cultivationBonusPct: 0, cultSpeedMult: 1.0, atkBonus: 4, hpBonus: 10, mpBonus: 10, defBonus: 2, desc: '外门最粗浅的吐纳法门，行气迟滞。' },
  { id: 'tech_qingmu_longevity', name: '青木长生诀', kind: 'main_method', element: 'wood', quality: 'spirit', tier: 'yellow', minRealm: 0, price: 180, costStones: 180, mpCost: 0, powerRatio: 1.0, cultivationBonusPct: 25, cultSpeedMult: 1.25, atkBonus: 12, hpBonus: 80, mpBonus: 35, defBonus: 12, desc: '百草谷嫡传木系心法，生机绵长、大幅抬升气血。' },
  { id: 'tech_xuanming_ice', name: '玄冥寒冰诀', kind: 'main_method', element: 'ice', quality: 'xuan', tier: 'xuan', minRealm: 1, price: 360, costStones: 360, mpCost: 0, powerRatio: 1.0, cultivationBonusPct: 40, cultSpeedMult: 1.4, atkBonus: 24, hpBonus: 110, mpBonus: 60, defBonus: 32, desc: '凝冰护体，攻守兼备，极难被同阶击穿。' },
  { id: 'tech_fentian_sun', name: '焚天炎阳诀', kind: 'main_method', element: 'fire', quality: 'xuan', tier: 'xuan', minRealm: 1, price: 380, costStones: 380, mpCost: 0, powerRatio: 1.0, cultivationBonusPct: 45, cultSpeedMult: 1.45, atkBonus: 36, hpBonus: 90, mpBonus: 65, defBonus: 18, desc: '至阳烈火心法，极大增强杀伐爆发。' },
  { id: 'tech_taisu_star_sutra', name: '太素星衍经', kind: 'main_method', element: 'star', quality: 'earth', tier: 'earth', minRealm: 2, price: 780, costStones: 780, mpCost: 0, powerRatio: 1.0, cultivationBonusPct: 90, cultSpeedMult: 1.9, atkBonus: 65, hpBonus: 220, mpBonus: 140, defBonus: 48, desc: '上古星辰至高心法，吐纳效率成倍飙升，无惧心魔。' },
  { id: 'tech_feiyue_demon_canon', name: '绯月太古魔典', kind: 'main_method', element: 'fire', quality: 'earth', tier: 'earth', minRealm: 2, price: 820, costStones: 820, mpCost: 0, powerRatio: 1.0, cultivationBonusPct: 95, cultSpeedMult: 1.95, atkBonus: 86, hpBonus: 190, mpBonus: 130, defBonus: 36, desc: '绯月魔宫镇宫绝学，以血月煞火淬炼真元，攻伐杀意冠绝同阶。' },
  { id: 'tech_jiuxiao_dao_scripture', name: '九霄太初道经', kind: 'main_method', element: 'star', quality: 'heaven', tier: 'heaven', minRealm: 3, price: 1580, costStones: 1580, mpCost: 0, powerRatio: 1.0, cultivationBonusPct: 135, cultSpeedMult: 2.35, atkBonus: 112, hpBonus: 380, mpBonus: 240, defBonus: 84, desc: '太古星盘深处显现的天品大道总纲，周天行气如星海奔涌，元婴大道可期。' },
  // 实战神通
  { id: 'skill_split_stone', name: '裂石斩', kind: 'battle_skill', element: 'metal', quality: 'mortal', tier: 'mortal', minRealm: 0, price: 0, costStones: 0, mpCost: 12, powerRatio: 1.35, atkBonus: 6, defBonus: 0, desc: '朴实无华的凡阶剑招，消耗少量灵力劈开敌防。' },
  { id: 'skill_qingshuang_triple', name: '青霜三叠剑', kind: 'battle_skill', element: 'ice', quality: 'spirit', tier: 'yellow', minRealm: 0, price: 160, costStones: 160, mpCost: 22, powerRatio: 1.85, atkBonus: 16, defBonus: 4, desc: '连出三道寒霜剑气，附带减速与破甲威势。' },
  { id: 'skill_turtle_shield', name: '龟息护体罡', kind: 'battle_skill', element: 'earth', quality: 'spirit', tier: 'yellow', minRealm: 0, price: 150, costStones: 150, mpCost: 18, powerRatio: 1.2, atkBonus: 6, defBonus: 22, desc: '凝厚土灵气成盾并回复气血，稳健苟命必备。' },
  { id: 'skill_purple_thunder', name: '紫霄神雷', kind: 'battle_skill', element: 'thunder', quality: 'xuan', tier: 'xuan', minRealm: 1, price: 360, costStones: 360, mpCost: 35, powerRatio: 2.35, atkBonus: 32, defBonus: 8, desc: '引动九霄紫雷轰击敌阵，无视部分护甲。' },
  { id: 'skill_jiuxiao_sword', name: '九霄御剑诀', kind: 'battle_skill', element: 'metal', quality: 'earth', tier: 'earth', minRealm: 2, price: 640, costStones: 640, mpCost: 45, powerRatio: 2.85, atkBonus: 58, defBonus: 14, desc: '剑冢遗刻真传，万剑归宗一击定鼎。' },
  { id: 'skill_blood_moon_eclipse', name: '血月蚀天斩', kind: 'battle_skill', element: 'fire', quality: 'earth', tier: 'earth', minRealm: 2, price: 680, costStones: 680, mpCost: 48, powerRatio: 3.05, atkBonus: 68, defBonus: 10, desc: '绯月魔宫秘传绝技，斩落一轮赤红血月，破甲焚脉威力惊人。' },
  { id: 'skill_star_meteor_burn', name: '星陨焚天', kind: 'battle_skill', element: 'star', quality: 'heaven', tier: 'heaven', minRealm: 2, price: 1100, costStones: 1100, mpCost: 58, powerRatio: 3.4, atkBonus: 95, defBonus: 24, desc: '牵引太古星辰陨落焚尽苍穹，越阶灭敌无上杀招。' },
];

export const TECHNIQUE_BY_ID: Record<string, TechniqueDef> = TECHNIQUE_DEFS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, TechniqueDef>,
);

export const TECHNIQUE_CATALOG: Record<string, TechniqueDef> = TECHNIQUE_BY_ID;

export interface CauldronDef {
  id: CauldronTier;
  name: string;
  quality: QualityTier;
  price: number;
  successBonus: number;
  extremeRateBonus: number;
  desc: string;
}

export const CAULDRON_DEFS: Record<CauldronTier, CauldronDef> = {
  bronze_cracked: {
    id: 'bronze_cracked',
    name: '青铜残炉',
    quality: 'mortal',
    price: 0,
    successBonus: 0,
    extremeRateBonus: 0,
    desc: '开局领用的斑驳旧炉，炉壁有裂纹，控火稍有偏差便会炸炉。',
  },
  crimson_xuan: {
    id: 'crimson_xuan',
    name: '赤火玄炉',
    quality: 'xuan',
    price: 260,
    successBonus: 18,
    extremeRateBonus: 15,
    desc: '赤铜刻火纹的中阶丹炉，温控平稳，可炼筑基破境丹。',
  },
  taisu_ancient: {
    id: 'taisu_ancient',
    name: '上古太素宝鼎',
    quality: 'earth',
    price: 680,
    successBonus: 35,
    extremeRateBonus: 40,
    desc: '云崖拍卖会慧眼捡漏的千年地品神鼎，极易成丹纹极品丹。',
  },
};

export const CAULDRON_CATALOG: Record<CauldronTier, CauldronDef> = CAULDRON_DEFS;

export interface PillRecipeDef {
  id: string;
  name: string;
  pillName: string;
  quality: QualityTier;
  requiredCauldron: CauldronTier;
  herbItemId: string;
  herbCost: number;
  stoneCost: number;
  outputItemId: string;
  baseOutputCount: number;
  cultivationReward: number;
  unlockHint: string;
  desc: string;
}

export const PILL_RECIPES: PillRecipeDef[] = [
  {
    id: 'recipe_ningqi',
    name: '《星露凝气丹方》',
    pillName: '星露凝气丹',
    quality: 'mortal',
    requiredCauldron: 'bronze_cracked',
    herbItemId: 'star_herb',
    herbCost: 1,
    stoneCost: 0,
    outputItemId: 'ningqi_pill',
    baseOutputCount: 1,
    cultivationReward: 35,
    unlockHint: '第一幕【药谷冤案】查明窃药真凶后，由百草谷丹圣南宫青檀亲授',
    desc: '太素百草谷入门丹方，以星露灵草炼化灵液，最宜炼气期稳固根基、增长修为。',
  },
  {
    id: 'recipe_huichun',
    name: '《玉露回春散方》',
    pillName: '凡品回春散',
    quality: 'mortal',
    requiredCauldron: 'bronze_cracked',
    herbItemId: 'star_herb',
    herbCost: 1,
    stoneCost: 8,
    outputItemId: 'healing_powder',
    baseOutputCount: 2,
    cultivationReward: 25,
    unlockHint: '云崖夜市坊市购入丹方玉简，或拜师南宫青檀获赠',
    desc: '药谷外门疗伤古方，出炉即得两份回春散，外域讨妖与闯阵必备补给。',
  },
  {
    id: 'recipe_chiyang',
    name: '《赤阳护脉丹方》',
    pillName: '清台护心丹',
    quality: 'spirit',
    requiredCauldron: 'bronze_cracked',
    herbItemId: 'star_herb',
    herbCost: 2,
    stoneCost: 20,
    outputItemId: 'huxin_pill',
    baseOutputCount: 2,
    cultivationReward: 55,
    unlockHint: '第三幕【残方解毒】推演君臣佐使配伍后自动领悟',
    desc: '烈阳花配温脉参中和玄冥寒毒的上古药方，可护持心脉、大幅稳固道心。',
  },
  {
    id: 'recipe_zhuji',
    name: '《凝星筑基丹方》',
    pillName: '筑基破境丹',
    quality: 'xuan',
    requiredCauldron: 'crimson_xuan',
    herbItemId: 'star_herb',
    herbCost: 2,
    stoneCost: 45,
    outputItemId: 'foundation_pill',
    baseOutputCount: 1,
    cultivationReward: 80,
    unlockHint: '云崖夜市坊市购入《筑基丹方玉简》，需赤火玄炉及以上方可开炉',
    desc: '冲击大境界破境渡劫之重宝丹方，服之气血灵力暴涨、渡劫成算大增。',
  },
  {
    id: 'recipe_jindan',
    name: '《金丹凝元丹方》',
    pillName: '金丹凝元丹',
    quality: 'earth',
    requiredCauldron: 'crimson_xuan',
    herbItemId: 'frost_lotus',
    herbCost: 1,
    stoneCost: 70,
    outputItemId: 'jindan_pill',
    baseOutputCount: 1,
    cultivationReward: 110,
    unlockHint: '珍宝坊购入《金丹凝元丹方》玉简，须赤火玄炉及以上方可凝丹',
    desc: '以寒潭冰莲为君药的凝丹古方，最宜筑基圆满修士凝聚金丹大道。',
  },
  {
    id: 'recipe_xingyuan',
    name: '《太素九纹星元丹方》',
    pillName: '九转凝星露',
    quality: 'earth',
    requiredCauldron: 'taisu_ancient',
    herbItemId: 'star_herb',
    herbCost: 3,
    stoneCost: 80,
    outputItemId: 'ningxing_dew',
    baseOutputCount: 1,
    cultivationReward: 130,
    unlockHint: '第四幕剑冢遗刻共鸣觉醒，或南宫青檀传授；须上古太素宝鼎方可承火',
    desc: '失传千年的地品星辰秘方，成丹可引星辉洗髓、大幅延寿与精进修为。',
  },
];

export const PILL_RECIPE_BY_ID: Record<string, PillRecipeDef> = PILL_RECIPES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, PillRecipeDef>,
);

export const CAULDRON_RANK: Record<CauldronTier, number> = {
  bronze_cracked: 0,
  crimson_xuan: 1,
  taisu_ancient: 2,
};

export interface StoryOnboardingGuide {
  id: string;
  questIndex: number;
  badge: string;
  title: string;
  summary: string;
  steps: string[];
  actionLabel?: string;
  actionType?: 'open_map' | 'open_cultivation' | 'open_pet' | 'open_cave' | 'open_tournament' | 'open_auction';
}

export const STORY_ONBOARDING_GUIDES: StoryOnboardingGuide[] = [
  {
    id: 'guide_act1_map_herb',
    questIndex: 0,
    badge: '问道初引 · 其一',
    title: '御剑舆图与灵气吐纳',
    summary: '九霄六大宗门与外域险地皆通过「世界舆图」往来；每旬拥有精力点，用尽后回大地图点【结旬休整】即可回满并领俸禄，本作无时间上限。',
    steps: [
      '点下方金字主线按钮打开【世界舆图】，进入「太素观星阁 → 百草悬圃」',
      '在百草悬圃采摘星露草，既可交差，也是后续依丹方炼丹的必备主药',
    ],
    actionLabel: '打开世界舆图',
    actionType: 'open_map',
  },
  {
    id: 'guide_act1_puzzle_alchemy',
    questIndex: 1,
    badge: '问道初引 · 其二',
    title: '古阵推理与「先有丹方，再开丹炉」',
    summary: '主线中嵌入了仙侠动脑解密与真实炼丹炉：必须先通过剧情或坊市习得【丹方】，再投灵草控三段炉火成丹。主线大按钮会自动依次引导每一步，不会卡关！',
    steps: [
      '先点主线大按钮进入【供词查伪】，揪出窃药真凶即可获南宫丹圣亲授《星露凝气丹方》',
      '习得丹方后，再点主线大按钮选中《星露凝气丹方》，在黄金温区锁定三火成丹',
    ],
  },
  {
    id: 'guide_act1_gear_combat',
    questIndex: 2,
    badge: '问道初引 · 其三',
    title: '五行破阵、法宝装备与回合斗法',
    summary: '外域妖兽凶猛且存在严格境界压制！迎战前可先点顶部【功法装备】查看或强化法器与实战神通，也可在纳戒中备好回春散。',
    steps: [
      '先破译【五行灵脉归位阵】取回护身机缘，再迎战云崖星煞妖狼',
      '击败妖狼后将触发第一重奇遇：太素星盘饮血启封，彻底治愈经脉暗伤',
    ],
    actionLabel: '查看功法装备',
    actionType: 'open_cultivation',
  },
  {
    id: 'guide_act2_breakthrough_bond',
    questIndex: 3,
    badge: '问道初引 · 其四',
    title: '闭关破境与当面红尘结缘',
    summary: '修为条攒满 100% 时顶部会亮起【点击突破】；与红颜同门交往须亲赴其所在殿宇，点右上角人物菜单即可当面论道、赠礼或好感达 40 后共参双修。',
    steps: [
      '打坐吐纳或服丹攒满修为，突破至【炼气中期】',
      '与任意一位红颜当面论道或赠礼，使好感达到 20 即可赴云崖夜市',
    ],
  },
  {
    id: 'guide_act2_market_auction',
    questIndex: 4,
    badge: '问道初引 · 其五',
    title: '云崖坊市、珍宝拍卖与丹方扩充',
    summary: '沧溟蜃楼汇聚九霄奇珍：可在坊市买下《玉露回春散方》《凝星筑基丹方》等丹方与神兵，也可进入【珍宝阁拍卖行】与萧沉竞拍或去赌石坊一试手气。',
    steps: [
      '在云崖夜市购置丹方或心仪物资，顺势捡漏地品丹炉【上古太素宝鼎】',
    ],
    actionLabel: '前往珍宝拍卖行',
    actionType: 'open_auction',
  },
  {
    id: 'guide_act2_pet_taming',
    questIndex: 5,
    badge: '问道初引 · 其六',
    title: '灵宠仙苑 · 机缘结契助战',
    summary: '击败迷雾竹林【九尾赤狐妖】后，可打开顶部【灵宠】仙苑结契赤狐幼崽「绒绒」，喂养进化后可提供强力战斗与探索增益！',
    steps: [
      '击败九尾赤狐妖后，点顶部【灵宠】收养灵宠并设为出战',
    ],
    actionLabel: '打开灵宠仙苑',
    actionType: 'open_pet',
  },
  {
    id: 'guide_act3_tribulation',
    questIndex: 6,
    badge: '问道初引 · 其七',
    title: '大境界渡劫与先天道果',
    summary: '玄冥黑蛟乃筑基大妖，炼气期硬闯必遭境界压制！请先将炼气修为升至圆满并渡劫踏入【筑基期】（可择红颜护法并觉醒先天本命道果），再破星锁斩蛟洗髓！',
    steps: [
      '修为圆满后点击顶部【⚡ 渡劫破境】晋入筑基期，再破二十八宿星锁斩杀黑蛟',
    ],
  },
  {
    id: 'guide_act3_mentorship',
    questIndex: 7,
    badge: '问道初引 · 其八',
    title: '拜师名门与灌顶传功',
    summary: '破译百草谷残缺丹方后不仅领悟《赤阳护脉丹方》，更可于【功法装备 → 拜师传功】中择一正道或魔道名师拜入师门，获赠镇派绝学与定期灌顶！',
    steps: [
      '推演君臣佐使药性配伍后，可打开【功法装备】拜师学艺并强化战力',
    ],
    actionLabel: '打开拜师与修炼录',
    actionType: 'open_cultivation',
  },
  {
    id: 'guide_act3_tournament',
    questIndex: 8,
    badge: '问道初引 · 其九',
    title: '九霄天骄大比 · 三轮晋级与押注',
    summary: '演武大比分为三轮晋级赛，开战前可打听对手破绽、以灵石押注翻倍盈利，更有嘴炮破防增益，一雪昔日外门受辱之耻！',
    steps: [
      '点主线大按钮开启【九霄天骄大比】，登台连克强敌夺得魁首',
    ],
    actionLabel: '进入天骄大比',
    actionType: 'open_tournament',
  },
  {
    id: 'guide_act4_cave_dual',
    questIndex: 9,
    badge: '问道初引 · 其十',
    title: '洞府仙居、宗门阶位与魔宫风云',
    summary: '晋入【金丹期】后，别忘了在顶部【洞府】升级聚灵阵与药圃、晋升宗门阶位领高额俸禄，并可于绯月大殿与魔尊商灼华共议正邪大局！',
    steps: [
      '修为突破至金丹期，并在绯月大殿与魔尊或圣女当面议事',
    ],
    actionLabel: '查看洞府与宗门阶位',
    actionType: 'open_cave',
  },
];

export interface MasterDef {
  id: string;
  characterId: CharacterId;
  name: string;
  title: string;
  faction: FactionType;
  sceneId: SceneId;
  requirementText: string;
  minRealm: number;
  minRelation: number;
  costStones: number;
  teachTechniqueId: string;
  giftTechniqueId: string;
  impartExpBonus: number;
  desc: string;
}

export const MASTER_DEFS: MasterDef[] = [
  {
    id: 'master_nangong',
    characterId: 'nangong_qingtan',
    name: '南宫青檀',
    title: '百草谷丹圣 · 正道丹师',
    faction: 'orthodox',
    sceneId: 'herb_garden',
    requirementText: '亲赴百草悬圃，好感 ≥ 10',
    minRealm: 0,
    minRelation: 10,
    costStones: 50,
    teachTechniqueId: 'tech_qingmu_longevity',
    giftTechniqueId: 'tech_qingmu_longevity',
    impartExpBonus: 110,
    desc: '精通丹火控温与木系长生心法，拜师即授《青木长生诀》并可求教灌顶传功。',
  },
  {
    id: 'master_sword_peak',
    characterId: 'shen_yanqiu',
    name: '沈砚秋',
    title: '剑雪峰首席 · 听雪剑脉',
    faction: 'orthodox',
    sceneId: 'snow_sword_peak',
    requirementText: '亲赴剑雪峰，好感 ≥ 20',
    minRealm: 0,
    minRelation: 20,
    costStones: 80,
    teachTechniqueId: 'skill_qingshuang_triple',
    giftTechniqueId: 'skill_qingshuang_triple',
    impartExpBonus: 120,
    desc: '剑雪峰正统剑道传承，拜师即传《青霜三叠剑》，大幅提升剑道攻伐。',
  },
  {
    id: 'master_tianji',
    characterId: 'su_wanxing',
    name: '苏晚星',
    title: '天机器阁首席 · 器道巧匠',
    faction: 'neutral',
    sceneId: 'tianji_workshop',
    requirementText: '亲赴天机器阁，好感 ≥ 15',
    minRealm: 0,
    minRelation: 15,
    costStones: 80,
    teachTechniqueId: 'skill_purple_thunder',
    giftTechniqueId: 'skill_purple_thunder',
    impartExpBonus: 115,
    desc: '精通阵纹炼器与天雷引动，拜师享法宝淬炼减耗并传授《紫霄神雷》。',
  },
  {
    id: 'master_star_pavilion',
    characterId: 'yun_qingluo',
    name: '云清洛',
    title: '幽微斋司命 · 星象秘传',
    faction: 'orthodox',
    sceneId: 'youwei_star_pavilion',
    requirementText: '亲赴观星秘阁，筑基期以上且好感 ≥ 25',
    minRealm: 1,
    minRelation: 25,
    costStones: 150,
    teachTechniqueId: 'tech_taisu_star_sutra',
    giftTechniqueId: 'tech_taisu_star_sutra',
    impartExpBonus: 160,
    desc: '传授上古星辰吐纳至高心法《太素星衍经》，破境心魔抗性大增。',
  },
  {
    id: 'master_demon_empress',
    characterId: 'shang_zhuohua',
    name: '商灼华',
    title: '绯月魔宫太上魔尊 · 魔道至尊',
    faction: 'demonic',
    sceneId: 'feiyue_main_hall',
    requirementText: '亲赴绯月大殿，筑基期以上且好感 ≥ 15',
    minRealm: 1,
    minRelation: 15,
    costStones: 180,
    teachTechniqueId: 'skill_star_meteor_burn',
    giftTechniqueId: 'skill_star_meteor_burn',
    impartExpBonus: 220,
    desc: '魔道绝世女尊，不拘正邪礼法；拜入其门下可得无上越阶杀招《星陨焚天》与雄浑魔道灌顶传功。',
  },
];

export const MASTER_BY_ID: Record<string, MasterDef> = MASTER_DEFS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, MasterDef>,
);

export const MASTER_CATALOG: Record<string, MasterDef> = MASTER_BY_ID;

export interface DualCultivationThemeDef {
  characterId: CharacterId;
  title: string;
  poem: string;
  primaryColor: number;
  secondaryColor: number;
  particleStyle: 'snow' | 'petals' | 'gold' | 'flame' | 'stars' | 'blood_moon' | 'runes' | 'butterflies' | 'lotus';
  auraDesc: string;
}

export const DUAL_CULTIVATION_THEMES: Record<string, DualCultivationThemeDef> = {
  shen_yanqiu: {
    characterId: 'shen_yanqiu',
    title: '飞雪剑辉 · 霜华同脉',
    poem: '雪落剑台寒意尽，冰心一缕入君怀。',
    primaryColor: 0xbae6fd,
    secondaryColor: 0xe0f2fe,
    particleStyle: 'snow',
    auraDesc: '漫天银霜剑气化作柔和雪环，围绕二人周天运转。',
  },
  jiang_zhiwei: {
    characterId: 'jiang_zhiwei',
    title: '星花青雾 · 灵木回春',
    poem: '百草含露香暗渡，春风不负枕边人。',
    primaryColor: 0x34d399,
    secondaryColor: 0xfde68a,
    particleStyle: 'petals',
    auraDesc: '青翠灵雾携着点点星花飘旋，温润滋养四肢百骸。',
  },
  xie_fuguang: {
    characterId: 'xie_fuguang',
    title: '鎏金蜃光 · 红尘共醉',
    poem: '万灯蜃楼皆作伴，一扇春风暖玉宵。',
    primaryColor: 0xf59e0b,
    secondaryColor: 0xfb7185,
    particleStyle: 'gold',
    auraDesc: '鎏金流光如云海华灯盘旋升腾，灵气醇厚绵长。',
  },
  pei_shuying: {
    characterId: 'pei_shuying',
    title: '赤焰星火 · 龙吟淬体',
    poem: '烈火熔金锻铁骨，侠心相照共长生。',
    primaryColor: 0xf97316,
    secondaryColor: 0xfef08a,
    particleStyle: 'flame',
    auraDesc: '炽烈赤焰化作温驯星火环绕周身，气血奔涌如潮。',
  },
  yun_qingluo: {
    characterId: 'yun_qingluo',
    title: '银河星轨 · 天命同弦',
    poem: '九天星河垂水镜，今宵不问命与天。',
    primaryColor: 0x818cf8,
    secondaryColor: 0x38bdf8,
    particleStyle: 'stars',
    auraDesc: '璀璨星河水镜在足下铺展，周天星辰与灵脉共振。',
  },
  murong_fei: {
    characterId: 'murong_fei',
    title: '血月绯雾 · 魅影同心',
    poem: '绯月悬空燃暗夜，魔焰生花只为君。',
    primaryColor: 0xf43f5e,
    secondaryColor: 0xfda4af,
    particleStyle: 'blood_moon',
    auraDesc: '暗红绯雾缠绕血月清辉，霸道魔元转为精纯真气。',
  },
  su_wanxing: {
    characterId: 'su_wanxing',
    title: '天机星阵 · 灵纹共鸣',
    poem: '万千星纹织巧意，寸心灵犀一点通。',
    primaryColor: 0x60a5fa,
    secondaryColor: 0xfbbf24,
    particleStyle: 'runes',
    auraDesc: '鎏金与靛蓝星阵缓缓旋转，精准梳理经脉灵流。',
  },
  wen_qingci: {
    characterId: 'wen_qingci',
    title: '墨竹书韵 · 清气归元',
    poem: '竹影摇风墨香暖，经卷深处见真心。',
    primaryColor: 0x2dd4bf,
    secondaryColor: 0xa7f3d0,
    particleStyle: 'petals',
    auraDesc: '清雅竹叶与金色古篆悬浮旋转，神识清明通透。',
  },
  nangong_qingtan: {
    characterId: 'nangong_qingtan',
    title: '莲华丹霞 · 纯阳温脉',
    poem: '白玉莲台生紫气，丹霞一缕洗凡尘。',
    primaryColor: 0xfde047,
    secondaryColor: 0x6ee7b7,
    particleStyle: 'lotus',
    auraDesc: '白玉金莲徐徐盛放，温厚丹霞灵气涤荡经脉。',
  },
  qin_shuyu: {
    characterId: 'qin_shuyu',
    title: '烟波云雾 · 漱玉清心',
    poem: '轻摇团扇听夜潮，玉露云烟润道心。',
    primaryColor: 0x38bdf8,
    secondaryColor: 0xfbbf24,
    particleStyle: 'gold',
    auraDesc: '黛青烟波夹带细碎金光流转，温柔平复气海躁动。',
  },
  rong_zhaohua: {
    characterId: 'rong_zhaohua',
    title: '紫金宝光 · 华彩归流',
    poem: '千金难买红颜笑，紫气东来入玉壶。',
    primaryColor: 0xc084fc,
    secondaryColor: 0xfacc15,
    particleStyle: 'gold',
    auraDesc: '紫金流霞化作瑰丽星环，汇聚八方天地灵气。',
  },
  ji_xuanyin: {
    characterId: 'ji_xuanyin',
    title: '玄黑血莲 · 煞气化元',
    poem: '血莲绽处寒霜退，唯与强者共此宵。',
    primaryColor: 0xe11d48,
    secondaryColor: 0x9333ea,
    particleStyle: 'blood_moon',
    auraDesc: '玄黑血莲于虚空盛开，雄浑煞气经双修化作极纯真元。',
  },
  qu_youtan: {
    characterId: 'qu_youtan',
    title: '墨紫幽蝶 · 幻香凝露',
    poem: '幽昙一现百毒散，银蝶翩跹绕指柔。',
    primaryColor: 0xa855f7,
    secondaryColor: 0xf472b6,
    particleStyle: 'butterflies',
    auraDesc: '漫天墨紫银蝶翩然起舞，奇门药香竟令百脉舒张。',
  },
  chu_hanyi: {
    characterId: 'chu_hanyi',
    title: '寒夜银星 · 暗影息锋',
    poem: '收刃卸甲星垂野，一诺千金守寒宵。',
    primaryColor: 0x6366f1,
    secondaryColor: 0xe2e8f0,
    particleStyle: 'stars',
    auraDesc: '冷冽银辉如夜幕星屑倾泻，肃杀剑气化为静谧灵流。',
  },
  shang_zhuohua: {
    characterId: 'shang_zhuohua',
    title: '赤金凰焰 · 魔尊渡元',
    poem: '凤鸣九幽燃苍穹，魔尊亲渡太古元。',
    primaryColor: 0xdc2626,
    secondaryColor: 0xfbbf24,
    particleStyle: 'flame',
    auraDesc: '赤金凤凰虚影展翅盘旋，磅礴上古魔元如江海灌体。',
  },
};
