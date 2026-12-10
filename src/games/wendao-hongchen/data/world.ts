import type { OriginId, PhaseType, SpiritRootId } from '../types';

export const REALMS = [
  { name: '炼气', baseMaxCultivation: 100, lifespanGain: 15, hpMult: 1.0, atkMult: 1.0 },
  { name: '筑基', baseMaxCultivation: 180, lifespanGain: 60, hpMult: 1.5, atkMult: 1.45 },
  { name: '金丹', baseMaxCultivation: 280, lifespanGain: 150, hpMult: 2.2, atkMult: 2.1 },
  { name: '元婴', baseMaxCultivation: 420, lifespanGain: 300, hpMult: 3.1, atkMult: 2.9 },
  { name: '化神', baseMaxCultivation: 600, lifespanGain: 600, hpMult: 4.2, atkMult: 3.8 },
] as const;

export const REALM_STAGES = ['初期', '中期', '后期', '圆满'] as const;

export const PHASE_LABELS: Record<PhaseType, string> = {
  early: '上旬',
  mid: '中旬',
  late: '下旬',
};

export function getRealmDisplay(realmIndex: number, realmStage: number): string {
  const realm = REALMS[Math.min(realmIndex, REALMS.length - 1)];
  const stage = REALM_STAGES[Math.min(realmStage, REALM_STAGES.length - 1)];
  return `${realm.name}${stage}`;
}

export function getStageMaxCultivation(realmIndex: number, realmStage: number): number {
  const base = REALMS[Math.min(realmIndex, REALMS.length - 1)].baseMaxCultivation;
  return Math.round(base * (1 + realmStage * 0.25));
}

export const ORIGINS: Record<
  OriginId,
  { name: string; desc: string; spiritStones: number; mindset: number; bonusText: string }
> = {
  sect_servant: {
    name: '体制内摸鱼老油条',
    desc: '穿越前深谙“汇报靠画饼、干活靠摸鱼”的职场兵法，进宗门三天就和长老、师姐混成自己人。',
    spiritStones: 80,
    mindset: 78,
    bonusText: '初始心境 +18，沈砚秋 & 姜知微初始好感 +6',
  },
  humble_rogue: {
    name: '拼夕夕砍价带货王',
    desc: '穿越前靠一张嘴把九块九包邮砍到倒贴运费，到了云崖夜市一眼看穿奸商套路。',
    spiritStones: 140,
    mindset: 65,
    bonusText: '启动灵石 140，云崖夜市购物自带 8 折，谢扶光初始好感 +6',
  },
  clan_branch: {
    name: '熬夜卷王程序员',
    desc: '通宵改完第 99 版需求后眼前一黑穿进修仙界，把打坐吐纳当后台脚本挂机跑。',
    spiritStones: 110,
    mindset: 68,
    bonusText: '自带护心丹×2，修炼/炼丹修为收益 +15%',
  },
};

export const SPIRIT_ROOTS: Record<
  SpiritRootId,
  { name: string; desc: string; cultivationBonus: number; speedBonus: number }
> = {
  sword: {
    name: '寒星剑骨',
    desc: '剑意通明、出手比抢演唱会门票还快，破敌先手拉满。',
    cultivationBonus: 1.08,
    speedBonus: 12,
  },
  fire_wood: {
    name: '青焰木灵',
    desc: '亲和灵草丹火，别人炼丹炸炉，你像做手冲咖啡一样稳。',
    cultivationBonus: 1.15,
    speedBonus: 5,
  },
  thunder: {
    name: '紫霄雷脉',
    desc: '自带避雷针体质，渡劫稳如老狗，战斗爆发极高。',
    cultivationBonus: 1.1,
    speedBonus: 9,
  },
  chaos: {
    name: '太素星脉',
    desc: '与穿越自带的“折叠屏传音玉简”天然共鸣，越往后期越离谱。',
    cultivationBonus: 1.18,
    speedBonus: 7,
  },
};

export const LOCATIONS = [
  { id: '太素星台', sect: '太素观星阁', desc: '绝崖云海之巅，古星盘阵纹在此流转。' },
  { id: '百草悬圃', sect: '太素观星阁', desc: '云雾缭绕的悬崖药圃，姜知微培育奇花之地。' },
  { id: '云崖夜市', sect: '太素观星阁外坊', desc: '灯火通明的山门坊市，散修与客卿云集。' },
  { id: '剑雪峰', sect: '太素观星阁', desc: '终年飘雪的古剑台，沈砚秋常在此守阵练剑。' },
  { id: '演武场', sect: '太素观星阁', desc: '星海盘龙擂台，宗门试炼与讨妖悬赏之地。' },
] as const;

export function getRelationStageLabel(relation: number, isRomance: boolean, daoCompanion: boolean): {
  label: string;
  tone: 'enemy' | 'cold' | 'neutral' | 'warm' | 'bond';
} {
  if (daoCompanion && isRomance && relation >= 60) {
    return { label: '结契道侣', tone: 'bond' };
  }
  if (relation <= -60) return { label: isRomance ? '决裂反目' : '不死不休', tone: 'enemy' };
  if (relation <= -20) return { label: isRomance ? '疏离冷漠' : '心生嫌隙', tone: 'cold' };
  if (relation < 20) return { label: isRomance ? '陌路初逢' : '泛泛之交', tone: 'neutral' };
  if (relation < 40) return { label: isRomance ? '初识有缘' : '投缘好友', tone: 'warm' };
  if (relation < 60) return { label: isRomance ? '红颜知己' : '莫逆挚友', tone: 'warm' };
  if (relation < 80) return { label: isRomance ? '情根深种' : '生死之交', tone: 'bond' };
  return { label: isRomance ? '待结道契' : '过命兄弟', tone: 'bond' };
}
