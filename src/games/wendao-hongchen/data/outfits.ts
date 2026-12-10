import type { CharacterId } from '../types';

export type OutfitId = 'default' | 'festival' | 'bond';

export interface OutfitOption {
  id: OutfitId;
  label: string;
  assetKey: string;
  url: string;
  storyTrigger: string;
}

/**
 * 剧情换装配置表：
 * 随着主线章节推进（如抵达沧溟海市/夜市盛会）或好感达 80 结为道侣，
 * 角色会自动切换对应华服与仙婚礼服，玩家亦可在舞台衣橱随时手动试穿。
 */
export const CHARACTER_OUTFITS: Partial<Record<CharacterId, OutfitOption[]>> = {
  shen_yanqiu: [
    {
      id: 'default',
      label: '听雪剑袍',
      assetKey: 'shen_yanqiu',
      url: './assets/games/wendao-hongchen/shen_yanqiu.webp',
      storyTrigger: '初始宗门常服',
    },
    {
      id: 'festival',
      label: '星夜华服',
      assetKey: 'shen_yanqiu_outfit_festival',
      url: './assets/games/wendao-hongchen/shen_yanqiu_outfit_festival.webp',
      storyTrigger: '沧溟海市 / 云崖夜市盛会自动换装',
    },
    {
      id: 'bond',
      label: '红尘仙婚',
      assetKey: 'shen_yanqiu_outfit_bond',
      url: './assets/games/wendao-hongchen/shen_yanqiu_outfit_bond.webp',
      storyTrigger: '好感 ≥ 80 或结为道侣自动换装',
    },
  ],
  jiang_zhiwei: [
    {
      id: 'default',
      label: '悬圃杏裳',
      assetKey: 'jiang_zhiwei',
      url: './assets/games/wendao-hongchen/jiang_zhiwei.webp',
      storyTrigger: '初始宗门常服',
    },
    {
      id: 'festival',
      label: '荷灯盛装',
      assetKey: 'jiang_zhiwei_outfit_festival',
      url: './assets/games/wendao-hongchen/jiang_zhiwei_outfit_festival.webp',
      storyTrigger: '夜市 / 海市花灯夜自动换装',
    },
  ],
  xie_fuguang: [
    {
      id: 'default',
      label: '绛紫云纱',
      assetKey: 'xie_fuguang',
      url: './assets/games/wendao-hongchen/xie_fuguang.webp',
      storyTrigger: '初始蜃楼常服',
    },
    {
      id: 'bond',
      label: '双星仙婚',
      assetKey: 'xie_fuguang_outfit_bond',
      url: './assets/games/wendao-hongchen/xie_fuguang_outfit_bond.webp',
      storyTrigger: '好感 ≥ 80 或结为道侣自动换装',
    },
  ],
};

/** 根据当前剧情地点、章节与道侣关系自动推演角色应穿服装 */
export function resolveStoryOutfit(
  charId: CharacterId,
  location: string,
  chapter: number,
  relation: number,
  daoCompanion: boolean,
): OutfitId {
  const list = CHARACTER_OUTFITS[charId];
  if (!list || list.length <= 1) return 'default';

  const hasBond = list.some((o) => o.id === 'bond');
  const hasFestival = list.some((o) => o.id === 'festival');

  if ((daoCompanion || relation >= 80) && hasBond) return 'bond';
  if (
    hasFestival &&
    (location.includes('海市') || location.includes('夜市') || location.includes('蜃楼') || chapter >= 2)
  ) {
    return 'festival';
  }
  return 'default';
}
