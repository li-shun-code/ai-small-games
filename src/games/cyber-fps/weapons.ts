export type WeaponId = 'rifle' | 'smg' | 'shotgun' | 'sniper' | 'minigun' | 'launcher';

export interface WeaponDef {
  id: WeaponId;
  slot: 1 | 2 | 3 | 4 | 5 | 6;
  name: string;
  shortName: string;
  shortDesc: string;
  damage: number;
  headshotMult: number;
  fireIntervalSec: number;
  magSize: number;
  maxReserve: number;
  reloadSec: number;
  pellets: number;
  spread: number;
  recoilKick: number;
  automatic: boolean;
  adsFov: number;
  tracerColor: number;
  accentHex: number;
  explosiveRadius?: number; // 榴弹炮范围伤害半径
}

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  rifle: {
    id: 'rifle',
    slot: 1,
    name: '脉冲突击步枪',
    shortName: '步枪',
    shortDesc: '全自动 · 稳定均衡',
    damage: 27,
    headshotMult: 2.0,
    fireIntervalSec: 0.11,
    magSize: 32,
    maxReserve: 192,
    reloadSec: 1.4,
    pellets: 1,
    spread: 0.013,
    recoilKick: 0.017,
    automatic: true,
    adsFov: 56,
    tracerColor: 0x38bdf8,
    accentHex: 0x00f0ff,
  },
  smg: {
    id: 'smg',
    slot: 2,
    name: '疾风双频冲锋枪',
    shortName: '冲锋',
    shortDesc: '极速连射 · 灵动跑打',
    damage: 19,
    headshotMult: 1.9,
    fireIntervalSec: 0.068,
    magSize: 42,
    maxReserve: 252,
    reloadSec: 1.2,
    pellets: 1,
    spread: 0.025,
    recoilKick: 0.012,
    automatic: true,
    adsFov: 62,
    tracerColor: 0x34d399,
    accentHex: 0x10b981,
  },
  shotgun: {
    id: 'shotgun',
    slot: 3,
    name: '重型裂空霰弹枪',
    shortName: '霰弹',
    shortDesc: '6发散射 · 近战秒杀',
    damage: 19,
    headshotMult: 1.8,
    fireIntervalSec: 0.66,
    magSize: 8,
    maxReserve: 56,
    reloadSec: 1.8,
    pellets: 6,
    spread: 0.065,
    recoilKick: 0.052,
    automatic: false,
    adsFov: 62,
    tracerColor: 0xf97316,
    accentHex: 0xff6b2b,
  },
  sniper: {
    id: 'sniper',
    slot: 4,
    name: '磁轨穿甲狙击枪',
    shortName: '狙击',
    shortDesc: '右键高倍镜 · 一枪爆头',
    damage: 98,
    headshotMult: 2.5,
    fireIntervalSec: 0.92,
    magSize: 6,
    maxReserve: 36,
    reloadSec: 2.0,
    pellets: 1,
    spread: 0.0015,
    recoilKick: 0.068,
    automatic: false,
    adsFov: 26,
    tracerColor: 0xe879f9,
    accentHex: 0xd946ef,
  },
  minigun: {
    id: 'minigun',
    slot: 5,
    name: '暴风加特林机枪',
    shortName: '机枪',
    shortDesc: '80发弹鼓 · 倾泻弹幕',
    damage: 17,
    headshotMult: 1.75,
    fireIntervalSec: 0.055,
    magSize: 80,
    maxReserve: 320,
    reloadSec: 2.35,
    pellets: 1,
    spread: 0.032,
    recoilKick: 0.011,
    automatic: true,
    adsFov: 64,
    tracerColor: 0xfacc15,
    accentHex: 0xeab308,
  },
  launcher: {
    id: 'launcher',
    slot: 6,
    name: '赤炎榴弹发射器',
    shortName: '榴弹',
    shortDesc: '大范围爆破 · 清群利器',
    damage: 115,
    headshotMult: 1.3,
    fireIntervalSec: 1.05,
    magSize: 4,
    maxReserve: 20,
    reloadSec: 2.1,
    pellets: 1,
    spread: 0.01,
    recoilKick: 0.075,
    automatic: false,
    adsFov: 60,
    tracerColor: 0xf43f5e,
    accentHex: 0xff2a55,
    explosiveRadius: 6.8,
  },
};

export const WEAPON_ORDER: WeaponId[] = ['rifle', 'smg', 'shotgun', 'sniper', 'minigun', 'launcher'];
