import type { WeaponId } from './weapons';

export type OperatorId = 'ayane' | 'rei' | 'lilith' | 'shion';

export interface OperatorDef {
  id: OperatorId;
  name: string;
  codename: string;
  role: string;
  defaultWeapon: WeaponId;
  accentColor: string;
  accentHex: number;
  maxHp: number;
  maxShield: number;
  skillName: string;
  skillDesc: string;
  skillCooldownSec: number;
  skillDurationSec: number;
  portraitUrl: string;
  quote: string;
}

/**
 * 四位二次元女特工配置。
 * 将生成的立绘下载保存至 public/assets/games/cyber-fps/ 对应文件名即可自动加载显示。
 */
export const OPERATORS: OperatorDef[] = [
  {
    id: 'ayane',
    name: '绯羽 · 绫音',
    codename: 'AYANE',
    role: '突击尖兵',
    defaultWeapon: 'rifle',
    accentColor: '#38bdf8',
    accentHex: 0x38bdf8,
    maxHp: 100,
    maxShield: 60,
    skillName: '超频连射',
    skillDesc: '6秒内全武器射速提升 45%，开火不消耗弹匣子弹。',
    skillCooldownSec: 16,
    skillDurationSec: 6,
    portraitUrl: './assets/games/cyber-fps/char_ayane.jpg',
    quote: '“全员跟紧我的节奏，零号防线绝不后退半步！”',
  },
  {
    id: 'rei',
    name: '霜华 · 零',
    codename: 'REI',
    role: '冰霜狙击',
    defaultWeapon: 'sniper',
    accentColor: '#c084fc',
    accentHex: 0xc084fc,
    maxHp: 90,
    maxShield: 65,
    skillName: '绝对零度',
    skillDesc: '6秒内子弹伤害提升 50%，后坐力近乎归零，专打一枪爆头。',
    skillCooldownSec: 18,
    skillDurationSec: 6,
    portraitUrl: './assets/games/cyber-fps/char_rei.jpg',
    quote: '“锁定目标。呼吸静止的瞬间，胜负已定。”',
  },
  {
    id: 'lilith',
    name: '炽星 · 莉莉丝',
    codename: 'LILITH',
    role: '破阵重炮',
    defaultWeapon: 'shotgun',
    accentColor: '#fb923c',
    accentHex: 0xfb923c,
    maxHp: 120,
    maxShield: 75,
    skillName: '炽星震荡',
    skillDesc: '立刻回满护盾，并对周围 12 米内所有敌军造成 95 点震荡爆破伤害！',
    skillCooldownSec: 15,
    skillDurationSec: 0,
    portraitUrl: './assets/games/cyber-fps/char_lilith.jpg',
    quote: '“躲在掩体后面多无聊啊，直接把它们轰飞吧！”',
  },
  {
    id: 'shion',
    name: '幻月 · 汐音',
    codename: 'SHION',
    role: '支援医疗',
    defaultWeapon: 'smg',
    accentColor: '#34d399',
    accentHex: 0x34d399,
    maxHp: 105,
    maxShield: 70,
    skillName: '纳米治愈阵',
    skillDesc: '释放治疗无人机，瞬间回复 60 生命、回满护盾并补充全部武器备弹。',
    skillCooldownSec: 17,
    skillDurationSec: 0,
    portraitUrl: './assets/games/cyber-fps/char_shion.jpg',
    quote: '“别勉强自己，治疗无人机随时待命哦！”',
  },
];

export const OPERATOR_BY_ID: Record<OperatorId, OperatorDef> = Object.fromEntries(
  OPERATORS.map((o) => [o.id, o]),
) as Record<OperatorId, OperatorDef>;
