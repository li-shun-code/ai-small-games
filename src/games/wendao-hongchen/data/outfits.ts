import type { CharacterId } from '../types';

export type OutfitId = 'default' | 'festival' | 'bond' | 'casual';

export interface OutfitOption {
  id: OutfitId;
  label: string;
  assetKey: string;
  url: string;
  storyTrigger: string;
}

function buildHeroineOutfits(
  charId: CharacterId,
  labels: { default: string; festival: string; bond: string; casual: string },
): OutfitOption[] {
  const base = `./assets/games/wendao-hongchen/${charId}`;
  return [
    {
      id: 'default',
      label: labels.default,
      assetKey: charId,
      url: `${base}.webp`,
      storyTrigger: '初始宗门常服',
    },
    {
      id: 'festival',
      label: labels.festival,
      assetKey: `${charId}_outfit_festival`,
      url: `${base}_outfit_festival.webp`,
      storyTrigger: '沧溟海市 / 云崖夜市盛会自动换装',
    },
    {
      id: 'bond',
      label: labels.bond,
      assetKey: `${charId}_outfit_bond`,
      url: `${base}_outfit_bond.webp`,
      storyTrigger: '好感 ≥ 80 或结为道侣自动换装',
    },
    {
      id: 'casual',
      label: labels.casual,
      assetKey: `${charId}_outfit_casual`,
      url: `${base}_outfit_casual.webp`,
      storyTrigger: '洞府私叙 / 闲居常服',
    },
  ];
}

/**
 * 全部 15 位女主剧情换装配置表：
 * 随着主线章节推进（如抵达沧溟海市/夜市盛会）或好感达 80 结为道侣，
 * 角色会自动切换对应华服与仙婚礼服，玩家亦可在舞台衣橱随时手动试穿。
 */
export const CHARACTER_OUTFITS: Partial<Record<CharacterId, OutfitOption[]>> = {
  shen_yanqiu: buildHeroineOutfits('shen_yanqiu', {
    default: '听雪剑袍',
    festival: '星夜华服',
    bond: '红尘仙婚',
    casual: '雪居便服',
  }),
  jiang_zhiwei: buildHeroineOutfits('jiang_zhiwei', {
    default: '悬圃杏裳',
    festival: '荷灯盛装',
    bond: '青鸾嫁衣',
    casual: '药圃轻衫',
  }),
  pei_shuying: buildHeroineOutfits('pei_shuying', {
    default: '玄甲剑装',
    festival: '赤焰宴服',
    bond: '烈火凤冠',
    casual: '锻庭轻袍',
  }),
  yun_qingluo: buildHeroineOutfits('yun_qingluo', {
    default: '司命星纱',
    festival: '星河华裳',
    bond: '星穹仙婚',
    casual: '观星素衣',
  }),
  wen_qingci: buildHeroineOutfits('wen_qingci', {
    default: '竹青儒衫',
    festival: '兰亭雅服',
    bond: '玉卷合卺',
    casual: '书斋常服',
  }),
  nangong_qingtan: buildHeroineOutfits('nangong_qingtan', {
    default: '白玉莲袍',
    festival: '紫丹盛装',
    bond: '金莲仙婚',
    casual: '药谷寝衣',
  }),
  xie_fuguang: buildHeroineOutfits('xie_fuguang', {
    default: '绛紫云纱',
    festival: '蜃楼夜宴',
    bond: '双星仙婚',
    casual: '听涛便装',
  }),
  su_wanxing: buildHeroineOutfits('su_wanxing', {
    default: '靛蓝机巧装',
    festival: '星灯巧裙',
    bond: '天机嫁衣',
    casual: '器阁轻衣',
  }),
  qin_shuyu: buildHeroineOutfits('qin_shuyu', {
    default: '黛青披帛',
    festival: '花月霓裳',
    bond: '锦绣良缘',
    casual: '茶寮素裙',
  }),
  rong_zhaohua: buildHeroineOutfits('rong_zhaohua', {
    default: '紫金织锦',
    festival: '千金华宴',
    bond: '凤仪大婚',
    casual: '阁中常服',
  }),
  murong_fei: buildHeroineOutfits('murong_fei', {
    default: '绯月轻纱',
    festival: '红月魅装',
    bond: '魔宫凤冠',
    casual: '月影便服',
  }),
  ji_xuanyin: buildHeroineOutfits('ji_xuanyin', {
    default: '玄黑血纹',
    festival: '暗夜金宴',
    bond: '玄凰婚服',
    casual: '寒渊轻袍',
  }),
  qu_youtan: buildHeroineOutfits('qu_youtan', {
    default: '墨紫银蝶',
    festival: '幽谷灯裳',
    bond: '紫蝶嫁衣',
    casual: '幽昙便裙',
  }),
  chu_hanyi: buildHeroineOutfits('chu_hanyi', {
    default: '暗夜劲装',
    festival: '墨染夜礼',
    bond: '冷月合婚',
    casual: '寒衣素装',
  }),
  shang_zhuohua: buildHeroineOutfits('shang_zhuohua', {
    default: '黑金凰袍',
    festival: '魔尊夜宴',
    bond: '帝尊合道',
    casual: '寝殿常服',
  }),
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
