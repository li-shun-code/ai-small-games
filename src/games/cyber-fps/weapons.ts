export type WeaponId = 'rifle' | 'shotgun' | 'sniper';

export interface WeaponDef {
  id: WeaponId;
  slot: 1 | 2 | 3;
  name: string;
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
}

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  rifle: {
    id: 'rifle',
    slot: 1,
    name: '脉冲突击步枪',
    shortDesc: '全自动 · 稳定压枪',
    damage: 26,
    headshotMult: 2.0,
    fireIntervalSec: 0.11,
    magSize: 30,
    maxReserve: 180,
    reloadSec: 1.45,
    pellets: 1,
    spread: 0.014,
    recoilKick: 0.018,
    automatic: true,
    adsFov: 56,
    tracerColor: 0x38bdf8,
    accentHex: 0x00f0ff,
  },
  shotgun: {
    id: 'shotgun',
    slot: 2,
    name: '重型裂空霰弹',
    shortDesc: '6发弹丸 · 近战秒杀',
    damage: 18,
    headshotMult: 1.8,
    fireIntervalSec: 0.68,
    magSize: 8,
    maxReserve: 48,
    reloadSec: 1.85,
    pellets: 6,
    spread: 0.068,
    recoilKick: 0.055,
    automatic: false,
    adsFov: 62,
    tracerColor: 0xf97316,
    accentHex: 0xff6b2b,
  },
  sniper: {
    id: 'sniper',
    slot: 3,
    name: '磁轨穿甲狙击',
    shortDesc: '右键高倍镜 · 一枪爆头',
    damage: 95,
    headshotMult: 2.4,
    fireIntervalSec: 0.95,
    magSize: 6,
    maxReserve: 30,
    reloadSec: 2.05,
    pellets: 1,
    spread: 0.002,
    recoilKick: 0.072,
    automatic: false,
    adsFov: 28,
    tracerColor: 0xe879f9,
    accentHex: 0xd946ef,
  },
};

export const WEAPON_ORDER: WeaponId[] = ['rifle', 'shotgun', 'sniper'];
