import type { CharacterId, MoodType, RegionId, SceneId, XiuxianSaveState } from '../types';
import {
  FACE_TO_FACE_SCRIPTS,
  loadMainQuestStepsFromJson,
} from '../engine/storyLoader';

export interface SceneActionDef {
  id:
    | 'meditate'
    | 'gather_herb'
    | 'refine_pill'
    | 'open_shop'
    | 'investigate_market'
    | 'sword_practice'
    | 'date_chat'
    | 'open_arena'
    | 'banquet_oath'
    | 'open_gamble'
    | 'open_scan'
    | 'open_secret_realm'
    | 'fight_wild_boss'
    | 'open_puzzle'
    | 'open_auction'
    | 'open_tournament'
    | 'open_mentorship';
  label: string;
  desc: string;
  apCost: number;
}

export interface WorldRegionDef {
  id: RegionId;
  name: string;
  title: string;
  factionTag: string;
  subtitle: string;
  bgUrl: string;
  mapX: number;
  mapY: number;
  connections: RegionId[];
  accentColor: string;
  badgeTone: 'gold' | 'jade' | 'rose' | 'sky' | 'amber' | 'crimson';
  featuredResidents: CharacterId[];
  scenes: SceneId[];
}

export interface MapSceneDef {
  id: SceneId;
  regionId: RegionId;
  kind: 'hall' | 'wild';
  name: string;
  subtitle: string;
  bgUrl: string;
  locationLabel: string;
  residents: CharacterId[];
  defaultSpeaker: CharacterId;
  quickTag: string;
  accentColor: string;
  wildEncounterId?: string;
  actions: SceneActionDef[];
}

export const WORLD_REGIONS: WorldRegionDef[] = [
  {
    id: 'taisu_sect',
    name: '太素观星阁',
    title: '中州星宗 · 正道魁首',
    factionTag: '本门主宗',
    subtitle: '悬于云海之巅的星辰道统，内设星台、主殿、药圃、雪峰、器阁与演武场六大殿宇。',
    bgUrl: './assets/games/wendao-hongchen/bg_taisu_terrace.webp',
    mapX: 50,
    mapY: 46,
    connections: ['youwei_pavilion', 'cangming_market', 'jinhuo_forge', 'feiyue_palace', 'outer_wilds'],
    accentColor: '#fbbf24',
    badgeTone: 'gold',
    featuredResidents: ['shen_yanqiu', 'jiang_zhiwei', 'nangong_qingtan', 'su_wanxing', 'taisu_zhenren'],
    scenes: [
      'taisu_terrace',
      'taisu_main_hall',
      'herb_garden',
      'snow_sword_peak',
      'tianji_workshop',
      'battle_arena',
    ],
  },
  {
    id: 'youwei_pavilion',
    name: '幽微斋',
    title: '北境云谷 · 星占隐宗',
    factionTag: '星占盟宗',
    subtitle: '隐于幽雾古松间的观星秘宗，执掌天机星仪与藏经万卷。',
    bgUrl: './assets/games/wendao-hongchen/bg_youwei_star_pavilion.webp',
    mapX: 52,
    mapY: 16,
    connections: ['taisu_sect', 'feiyue_palace', 'outer_wilds'],
    accentColor: '#38bdf8',
    badgeTone: 'sky',
    featuredResidents: ['yun_qingluo', 'wen_qingci', 'mo_xuanzi'],
    scenes: ['youwei_star_pavilion', 'moying_library'],
  },
  {
    id: 'cangming_market',
    name: '沧溟蜃楼',
    title: '东南海市 · 仙界商盟',
    factionTag: '坊市商盟',
    subtitle: '万灯不夜的仙侠第一坊市，珍宝拍卖、云崖鉴石与黑市暗流皆聚于此。',
    bgUrl: './assets/games/wendao-hongchen/bg_mirage_market.webp',
    mapX: 80,
    mapY: 66,
    connections: ['taisu_sect', 'jinhuo_forge', 'outer_wilds'],
    accentColor: '#f59e0b',
    badgeTone: 'amber',
    featuredResidents: ['xie_fuguang', 'qin_shuyu', 'rong_zhaohua', 'chu_hanyi'],
    scenes: ['mirage_market', 'mirage_treasure_hall', 'tingchao_teahouse'],
  },
  {
    id: 'jinhuo_forge',
    name: '烬火锻庭',
    title: '西南赤谷 · 器道剑宗',
    factionTag: '锻兵名门',
    subtitle: '熔岩与剑意交织的炼器圣地，神兵淬炼与百炼试剑名震九霄。',
    bgUrl: './assets/games/wendao-hongchen/bg_jinhuo_forge_hall.webp',
    mapX: 22,
    mapY: 72,
    connections: ['taisu_sect', 'cangming_market', 'feiyue_palace'],
    accentColor: '#fb7185',
    badgeTone: 'rose',
    featuredResidents: ['pei_shuying', 'pei_lie'],
    scenes: ['jinhuo_forge_hall', 'bailian_sword_stage'],
  },
  {
    id: 'feiyue_palace',
    name: '绯月魔宫',
    title: '西北赤渊 · 魔道巨擘',
    factionTag: '绯月魔宗',
    subtitle: '血月悬空的魔道宫阙，规矩唯论强弱与机缘，既险且藏无上魔道传承。',
    bgUrl: './assets/games/wendao-hongchen/bg_feiyue_main_hall.webp',
    mapX: 18,
    mapY: 26,
    connections: ['taisu_sect', 'youwei_pavilion', 'jinhuo_forge'],
    accentColor: '#f43f5e',
    badgeTone: 'crimson',
    featuredResidents: ['shang_zhuohua', 'murong_fei', 'ji_xuanyin', 'qu_youtan'],
    scenes: ['feiyue_main_hall', 'blood_moon_altar'],
  },
  {
    id: 'outer_wilds',
    name: '九霄外域 · 妖地秘境',
    title: '东荒险境 · 讨妖历练',
    factionTag: '野外妖地',
    subtitle: '护山大阵之外的荒野与古修遗迹，诸方妖兽盘踞，境界不足切莫硬闯大妖老巢。',
    bgUrl: './assets/games/wendao-hongchen/bg_wild_bamboo_forest.webp',
    mapX: 82,
    mapY: 26,
    connections: ['taisu_sect', 'youwei_pavilion', 'cangming_market'],
    accentColor: '#34d399',
    badgeTone: 'jade',
    featuredResidents: ['shen_yanqiu', 'pei_shuying', 'ji_xuanyin', 'qu_youtan'],
    scenes: ['wild_cliff_slope', 'wild_bamboo_forest', 'wild_cold_abyss', 'wild_star_abyss'],
  },
];

export const WORLD_REGION_BY_ID: Record<RegionId, WorldRegionDef> = WORLD_REGIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<RegionId, WorldRegionDef>,
);

export const MAP_SCENES: MapSceneDef[] = [
  // ==================== 一、太素观星阁（6殿） ====================
  {
    id: 'taisu_terrace',
    regionId: 'taisu_sect',
    kind: 'hall',
    name: '太素星台',
    subtitle: '悬崖古殿与巨型黄金星盘，闭关吐纳与神识巡查所在',
    bgUrl: './assets/games/wendao-hongchen/bg_taisu_terrace.webp',
    locationLabel: '太素观星阁 · 太素星台',
    residents: ['shen_yanqiu', 'yun_qingluo', 'su_wanxing', 'taisu_zhenren'],
    defaultSpeaker: 'shen_yanqiu',
    quickTag: '闭关吐纳 · 神识巡查',
    accentColor: '#fbbf24',
    actions: [
      { id: 'meditate', label: '观星闭关打坐', desc: '消耗 1 精力，吸纳星辉涨修为经验并回复灵力', apCost: 1 },
      { id: 'open_scan', label: '神识辨妖巡查', desc: '消耗 1 精力，凝神巡查灵脉揪出潜伏妖修', apCost: 1 },
      { id: 'date_chat', label: '当面叙话论道', desc: '消耗 1 精力，与在场同门当面交流增进情谊', apCost: 1 },
      { id: 'banquet_oath', label: '出席星台盛会', desc: '触发星灯夜宴大典', apCost: 0 },
    ],
  },
  {
    id: 'taisu_main_hall',
    regionId: 'taisu_sect',
    kind: 'hall',
    name: '太素大殿',
    subtitle: '掌门太素真人议事正殿，聆听大道与求教心法所在',
    bgUrl: './assets/games/wendao-hongchen/bg_taisu_main_hall.webp',
    locationLabel: '太素观星阁 · 太素大殿',
    residents: ['taisu_zhenren', 'gu_changfeng', 'shen_yanqiu'],
    defaultSpeaker: 'taisu_zhenren',
    quickTag: '掌门正殿 · 听道悟法',
    accentColor: '#eab308',
    actions: [
      { id: 'meditate', label: '大殿听道悟法', desc: '消耗 1 精力，聆听掌门讲道提升修为与感悟', apCost: 1 },
      { id: 'date_chat', label: '向掌门长老请益', desc: '消耗 1 精力，当面请教宗门修行要务', apCost: 1 },
    ],
  },
  {
    id: 'herb_garden',
    regionId: 'taisu_sect',
    kind: 'hall',
    name: '百草悬圃',
    subtitle: '云雾仙药圃与白玉丹亭，丹圣南宫青檀与姜知微炼丹采药之地',
    bgUrl: './assets/games/wendao-hongchen/bg_herb_garden.webp',
    locationLabel: '太素观星阁 · 百草悬圃',
    residents: ['jiang_zhiwei', 'nangong_qingtan'],
    defaultSpeaker: 'jiang_zhiwei',
    quickTag: '采药炼丹 · 拜师丹圣',
    accentColor: '#34d399',
    actions: [
      { id: 'gather_herb', label: '采摘星露灵草', desc: '消耗 1 精力，采集灵草入纳戒并赚取些许灵石', apCost: 1 },
      { id: 'refine_pill', label: '开炉控火炼丹', desc: '消耗 1 精力，投入真实药材控火凝丹（防炸炉）', apCost: 1 },
      { id: 'date_chat', label: '与谷中佳人叙话', desc: '消耗 1 精力，与姜知微或南宫丹圣当面请教', apCost: 1 },
    ],
  },
  {
    id: 'snow_sword_peak',
    regionId: 'taisu_sect',
    kind: 'hall',
    name: '剑雪峰',
    subtitle: '万仞飞雪绝壁，清冷剑仙沈砚秋悟剑与古剑冢所在',
    bgUrl: './assets/games/wendao-hongchen/bg_snow_sword_peak.webp',
    locationLabel: '太素观星阁 · 剑雪峰',
    residents: ['shen_yanqiu', 'lu_hanzhou', 'pei_shuying'],
    defaultSpeaker: 'shen_yanqiu',
    quickTag: '雪崖悟剑 · 山海誓约',
    accentColor: '#7dd3fc',
    actions: [
      { id: 'sword_practice', label: '雪崖练剑悟道', desc: '消耗 1 精力，磨砺剑意并增长修为感悟', apCost: 1 },
      { id: 'date_chat', label: '与峰上同道叙话', desc: '消耗 1 精力，与沈砚秋等当面切磋交流', apCost: 1 },
      { id: 'banquet_oath', label: '许下山海道侣誓约', desc: '与情深意重之道侣结下山海之契', apCost: 0 },
    ],
  },
  {
    id: 'tianji_workshop',
    regionId: 'taisu_sect',
    kind: 'hall',
    name: '天机器阁',
    subtitle: '苏晚星主持的炼器阵法工坊，可淬炼法宝与参悟星纹',
    bgUrl: './assets/games/wendao-hongchen/bg_tianji_workshop.webp',
    locationLabel: '太素观星阁 · 天机器阁',
    residents: ['su_wanxing', 'gu_changfeng'],
    defaultSpeaker: 'su_wanxing',
    quickTag: '法宝淬炼 · 阵纹参悟',
    accentColor: '#60a5fa',
    actions: [
      { id: 'meditate', label: '星阵静室吐纳', desc: '消耗 1 精力，借聚灵阵法稳步提升修为经验', apCost: 1 },
      { id: 'open_scan', label: '星阵灵脉探查', desc: '消耗 1 精力，排查宗门内外异常妖气', apCost: 1 },
      { id: 'date_chat', label: '向苏首席请教器道', desc: '消耗 1 精力，与苏晚星当面探讨阵纹炼器', apCost: 1 },
    ],
  },
  {
    id: 'battle_arena',
    regionId: 'taisu_sect',
    kind: 'hall',
    name: '演武场',
    subtitle: '星海盘龙浮空擂台，宗门演武大比与历练刷怪之地',
    bgUrl: './assets/games/wendao-hongchen/bg_battle_arena.webp',
    locationLabel: '太素观星阁 · 演武场',
    residents: ['pei_shuying', 'lu_hanzhou', 'shen_yanqiu'],
    defaultSpeaker: 'pei_shuying',
    quickTag: '演武大比 · 讨妖历练',
    accentColor: '#f43f5e',
    actions: [
      { id: 'open_arena', label: '历练刷怪与悬赏', desc: '挑选匹配境界的妖兽实战赚经验与灵材', apCost: 0 },
      { id: 'open_secret_realm', label: '星渊秘境探宝', desc: '消耗 1 精力，深入五层秘境寻宝见好就收', apCost: 1 },
      { id: 'sword_practice', label: '擂台练招热身', desc: '消耗 1 精力，磨炼功法感悟与修为', apCost: 1 },
    ],
  },

  // ==================== 二、沧溟蜃楼（3处） ====================
  {
    id: 'mirage_market',
    regionId: 'cangming_market',
    kind: 'hall',
    name: '云崖夜市',
    subtitle: '万灯不夜的仙侠坊市，淘货鉴石、打探秘闻与黑市交锋之地',
    bgUrl: './assets/games/wendao-hongchen/bg_mirage_market.webp',
    locationLabel: '沧溟蜃楼 · 云崖夜市',
    residents: ['xie_fuguang', 'qin_shuyu', 'chu_hanyi'],
    defaultSpeaker: 'xie_fuguang',
    quickTag: '坊市采买 · 云崖鉴石',
    accentColor: '#f59e0b',
    actions: [
      { id: 'open_shop', label: '逛坊市采买灵材', desc: '选购丹药、法宝、心法与礼品（不耗精力）', apCost: 0 },
      { id: 'open_gamble', label: '云崖原石鉴宝', desc: '慧眼识石切出星髓灵玉（不耗精力）', apCost: 0 },
      { id: 'investigate_market', label: '暗巷话术探秘', desc: '消耗 1 精力，与黑市眼线智斗套取机密情报', apCost: 1 },
      { id: 'date_chat', label: '与夜市佳人叙话', desc: '消耗 1 精力，当面结交谢扶光、秦漱玉或楚寒衣', apCost: 1 },
    ],
  },
  {
    id: 'mirage_treasure_hall',
    regionId: 'cangming_market',
    kind: 'hall',
    name: '蜃楼珍宝阁',
    subtitle: '沧溟商盟核心拍卖行，容昭华主槌、谢扶光坐镇迎客',
    bgUrl: './assets/games/wendao-hongchen/bg_mirage_treasure_hall.webp',
    locationLabel: '沧溟蜃楼 · 蜃楼珍宝阁',
    residents: ['rong_zhaohua', 'xie_fuguang', 'xiao_chen'],
    defaultSpeaker: 'rong_zhaohua',
    quickTag: '珍宝拍卖 · 蒙尘捡漏',
    accentColor: '#fbbf24',
    actions: [
      { id: 'open_shop', label: '浏览珍宝阁名录', desc: '选购高阶丹药与法宝珍品（不耗精力）', apCost: 0 },
      { id: 'open_gamble', label: '雅间鉴切古原石', desc: '高倍率鉴石博机缘（不耗精力）', apCost: 0 },
      { id: 'date_chat', label: '与阁中名流叙话', desc: '消耗 1 精力，与容昭华、谢扶光当面论交', apCost: 1 },
    ],
  },
  {
    id: 'tingchao_teahouse',
    regionId: 'cangming_market',
    kind: 'hall',
    name: '听潮茶寮',
    subtitle: '临崖听涛的江湖情报茶肆，主事秦漱玉笑看九霄暗流',
    bgUrl: './assets/games/wendao-hongchen/bg_tingchao_teahouse.webp',
    locationLabel: '沧溟蜃楼 · 听潮茶寮',
    residents: ['qin_shuyu', 'chu_hanyi', 'xie_fuguang'],
    defaultSpeaker: 'qin_shuyu',
    quickTag: '听潮探密 · 黑市茶肆',
    accentColor: '#d97706',
    actions: [
      { id: 'investigate_market', label: '茶寮暗访套情报', desc: '消耗 1 精力，借茶肆暗流打探正邪秘闻', apCost: 1 },
      { id: 'date_chat', label: '品茗与秦主事叙话', desc: '消耗 1 精力，当面交流增进情谊与心境', apCost: 1 },
    ],
  },

  // ==================== 三、烬火锻庭（2殿） ====================
  {
    id: 'jinhuo_forge_hall',
    regionId: 'jinhuo_forge',
    kind: 'hall',
    name: '赤炎锻魂殿',
    subtitle: '地火奔涌的炼器神殿，裴疏影与裴烈淬炼神兵之处',
    bgUrl: './assets/games/wendao-hongchen/bg_jinhuo_forge_hall.webp',
    locationLabel: '烬火锻庭 · 赤炎锻魂殿',
    residents: ['pei_shuying', 'pei_lie'],
    defaultSpeaker: 'pei_shuying',
    quickTag: '地火淬兵 · 锻体悟剑',
    accentColor: '#fb7185',
    actions: [
      { id: 'sword_practice', label: '借地火淬炼剑意', desc: '消耗 1 精力，提升修为与实战感悟', apCost: 1 },
      { id: 'date_chat', label: '与裴氏兄妹叙话', desc: '消耗 1 精力，当面切磋请教锻兵之道', apCost: 1 },
    ],
  },
  {
    id: 'bailian_sword_stage',
    regionId: 'jinhuo_forge',
    kind: 'hall',
    name: '百炼试剑台',
    subtitle: '赤岩峡谷间的悬空古剑台，剑修切磋与讨妖试剑圣地',
    bgUrl: './assets/games/wendao-hongchen/bg_bailian_sword_stage.webp',
    locationLabel: '烬火锻庭 · 百炼试剑台',
    residents: ['pei_shuying', 'pei_lie'],
    defaultSpeaker: 'pei_shuying',
    quickTag: '百炼试剑 · 悬赏历练',
    accentColor: '#f97316',
    actions: [
      { id: 'sword_practice', label: '峡谷重剑切磋', desc: '消耗 1 精力，大幅增长修为与感悟', apCost: 1 },
      { id: 'open_arena', label: '试剑台悬赏挑战', desc: '挑选妖兽历练攒经验与战利品', apCost: 0 },
    ],
  },

  // ==================== 四、幽微斋（2殿） ====================
  {
    id: 'youwei_star_pavilion',
    regionId: 'youwei_pavilion',
    kind: 'hall',
    name: '观星秘阁',
    subtitle: '云雾缭绕的水镜星台，云清洛夜观天象推演星轨之所',
    bgUrl: './assets/games/wendao-hongchen/bg_youwei_star_pavilion.webp',
    locationLabel: '幽微斋 · 观星秘阁',
    residents: ['yun_qingluo', 'mo_xuanzi'],
    defaultSpeaker: 'yun_qingluo',
    quickTag: '水镜观星 · 星象秘传',
    accentColor: '#38bdf8',
    actions: [
      { id: 'meditate', label: '水镜观星吐纳', desc: '消耗 1 精力，修为经验与心境双涨', apCost: 1 },
      { id: 'open_scan', label: '星仪神识辨妖', desc: '消耗 1 精力，借星仪查探潜伏妖邪', apCost: 1 },
      { id: 'date_chat', label: '与清洛圣女论星', desc: '消耗 1 精力，当面静坐赏星增进情谊', apCost: 1 },
    ],
  },
  {
    id: 'moying_library',
    regionId: 'youwei_pavilion',
    kind: 'hall',
    name: '墨影藏经楼',
    subtitle: '万卷竹简与玉册悬空的古楼，温清辞师姐与墨玄子镇守秘录',
    bgUrl: './assets/games/wendao-hongchen/bg_moying_library.webp',
    locationLabel: '幽微斋 · 墨影藏经楼',
    residents: ['wen_qingci', 'mo_xuanzi', 'yun_qingluo'],
    defaultSpeaker: 'wen_qingci',
    quickTag: '古籍研读 · 五行阵理',
    accentColor: '#818cf8',
    actions: [
      { id: 'meditate', label: '研读上古星轨古卷', desc: '消耗 1 精力，稳固心境并提升修为感悟', apCost: 1 },
      { id: 'date_chat', label: '向温师姐借卷论学', desc: '消耗 1 精力，与温清辞或墨玄子当面请教', apCost: 1 },
    ],
  },

  // ==================== 五、绯月魔宫（2殿） ====================
  {
    id: 'feiyue_main_hall',
    regionId: 'feiyue_palace',
    kind: 'hall',
    name: '绯月大殿',
    subtitle: '赤月照耀的玄黑玉殿，太上魔尊商灼华与圣女慕容绯居于此间',
    bgUrl: './assets/games/wendao-hongchen/bg_feiyue_main_hall.webp',
    locationLabel: '绯月魔宫 · 绯月大殿',
    residents: ['shang_zhuohua', 'murong_fei', 'ji_xuanyin'],
    defaultSpeaker: 'shang_zhuohua',
    quickTag: '魔尊宝殿 · 魔道传承',
    accentColor: '#f43f5e',
    actions: [
      { id: 'date_chat', label: '与魔宫诸尊交锋论道', desc: '消耗 1 精力，当面拜会商灼华、慕容绯或姬玄音', apCost: 1 },
      { id: 'open_gamble', label: '魔宫玄石豪鉴', desc: '绯月特供原石鉴宝（不耗精力）', apCost: 0 },
      { id: 'sword_practice', label: '魔焰切磋悟道', desc: '消耗 1 精力，实战磨砺修为与感悟', apCost: 1 },
    ],
  },
  {
    id: 'blood_moon_altar',
    regionId: 'feiyue_palace',
    kind: 'hall',
    name: '血月秘坛',
    subtitle: '绯月魔宫深处的古祭坛，曲幽昙炼制奇门毒丹与秘境裂隙入口',
    bgUrl: './assets/games/wendao-hongchen/bg_blood_moon_altar.webp',
    locationLabel: '绯月魔宫 · 血月秘坛',
    residents: ['qu_youtan', 'murong_fei', 'chu_hanyi'],
    defaultSpeaker: 'qu_youtan',
    quickTag: '秘境探宝 · 魔火淬体',
    accentColor: '#e11d48',
    actions: [
      { id: 'open_secret_realm', label: '潜入血月星渊探宝', desc: '消耗 1 精力，深入五层秘境险中求富贵', apCost: 1 },
      { id: 'meditate', label: '赤月引煞炼心', desc: '消耗 1 精力，高收益闭关打坐吐纳', apCost: 1 },
      { id: 'date_chat', label: '与毒谷妖女周旋', desc: '消耗 1 精力，当面与曲幽昙或楚寒衣交易试探', apCost: 1 },
    ],
  },

  // ==================== 六、九霄外域 · 妖地秘境（4处） ====================
  {
    id: 'wild_cliff_slope',
    regionId: 'outer_wilds',
    kind: 'wild',
    name: '云崖荒坡',
    subtitle: '太素山门之外的乱石荒坡，【云崖星煞妖狼】盘踞于此',
    bgUrl: './assets/games/wendao-hongchen/bg_wild_cliff_slope.webp',
    locationLabel: '九霄外域 · 云崖荒坡',
    residents: ['shen_yanqiu', 'wen_qingci'],
    defaultSpeaker: 'shen_yanqiu',
    quickTag: '炼气试炼 · 云崖星煞妖狼',
    accentColor: '#f59e0b',
    wildEncounterId: 'cliff_wolf',
    actions: [
      { id: 'fight_wild_boss', label: '迎战【云崖星煞妖狼】', desc: '讨伐盘踞荒坡的妖狼（建议炼气初期备齐回血丹）', apCost: 0 },
      { id: 'gather_herb', label: '荒坡搜寻野灵草', desc: '消耗 1 精力，采集寻常灵草入纳戒', apCost: 1 },
    ],
  },
  {
    id: 'wild_bamboo_forest',
    regionId: 'outer_wilds',
    kind: 'wild',
    name: '迷雾竹林',
    subtitle: '妖火弥漫的幽深古竹林，百年大妖【九尾赤狐妖】藏身林中',
    bgUrl: './assets/games/wendao-hongchen/bg_wild_bamboo_forest.webp',
    locationLabel: '九霄外域 · 迷雾竹林',
    residents: ['jiang_zhiwei', 'murong_fei', 'qu_youtan'],
    defaultSpeaker: 'jiang_zhiwei',
    quickTag: '炼气后期 · 九尾赤狐妖',
    accentColor: '#10b981',
    wildEncounterId: 'bamboo_fox_demon',
    actions: [
      { id: 'fight_wild_boss', label: '讨伐【九尾赤狐妖】', desc: '迎战百年九尾赤狐，修为不足易遭重创', apCost: 0 },
      { id: 'open_scan', label: '林中神识搜踪', desc: '消耗 1 精力，排查林间潜伏妖气', apCost: 1 },
    ],
  },
  {
    id: 'wild_cold_abyss',
    regionId: 'outer_wilds',
    kind: 'wild',
    name: '寒潭秘境',
    subtitle: '雷云密布的冰封深潭，【玄冥黑蛟】镇守上古洗髓灵池',
    bgUrl: './assets/games/wendao-hongchen/bg_wild_cold_abyss.webp',
    locationLabel: '九霄外域 · 寒潭秘境',
    residents: ['ji_xuanyin', 'pei_shuying'],
    defaultSpeaker: 'ji_xuanyin',
    quickTag: '筑基大妖 · 玄冥黑蛟',
    accentColor: '#38bdf8',
    wildEncounterId: 'abyss_flood_dragon',
    actions: [
      { id: 'fight_wild_boss', label: '斩杀【玄冥黑蛟】', desc: '筑基级大妖！炼气期硬闯将被境界压制直接秒杀', apCost: 0 },
      { id: 'open_secret_realm', label: '寒潭深处探宝', desc: '消耗 1 精力，探寻潭底沉没秘宝', apCost: 1 },
    ],
  },
  {
    id: 'wild_star_abyss',
    regionId: 'outer_wilds',
    kind: 'wild',
    name: '九霄星渊',
    subtitle: '九天星海裂隙之巅，终极古兽【太古星渊苍龙】苏醒于此',
    bgUrl: './assets/games/wendao-hongchen/bg_wild_star_abyss.webp',
    locationLabel: '九霄外域 · 九霄星渊',
    residents: ['shen_yanqiu', 'yun_qingluo', 'shang_zhuohua'],
    defaultSpeaker: 'shen_yanqiu',
    quickTag: '金丹终战 · 太古星渊苍龙',
    accentColor: '#eab308',
    wildEncounterId: 'celestial_star_dragon',
    actions: [
      { id: 'fight_wild_boss', label: '终极决战【太古星渊苍龙】', desc: '金丹圆满级终极强敌！境界未至切勿轻进', apCost: 0 },
      { id: 'open_secret_realm', label: '星渊裂隙探宝', desc: '消耗 1 精力，高危秘境搜寻稀世奇珍', apCost: 1 },
    ],
  },
];

export const MAP_SCENE_BY_ID: Record<SceneId, MapSceneDef> = MAP_SCENES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SceneId, MapSceneDef>,
);

export interface DialogueBeat {
  speakerId: CharacterId;
  speakerLabel?: string;
  mood: MoodType;
  text: string;
  hidePortrait?: boolean;
}

export interface QuestChoiceOption {
  styleTag: string;
  label: string;
  branchTag?: string;
  endingId?: string;
  replyBeats: DialogueBeat[];
  relationBonus?: number;
  alignmentKey?: 'righteous' | 'cunning' | 'romantic';
}

export interface MainQuestStepDef {
  index: number;
  act: number;
  actTitle: string;
  title: string;
  cutsceneId?: string;
  introScene: SceneId;
  introBeats: DialogueBeat[];
  introChoices: [QuestChoiceOption, QuestChoiceOption, QuestChoiceOption];

  objectiveSummary: string;
  nextCtaLabel: string;
  targetScene: SceneId;
  highlightAction?: SceneActionDef['id'];
  targetEncounterId?: string;
  puzzleId?: string;
  completionRules?: Array<
    | { type: 'flag'; key: string }
    | { type: 'minRealm'; realmIndex: number }
    | { type: 'minRealmOrStage'; realmIndex: number; realmStage: number }
    | { type: 'minRelationAny'; value: number }
  >;
  checkCompleted: (save: XiuxianSaveState) => boolean;

  turnInScene: SceneId;
  turnInBeats: DialogueBeat[];
  customOathBeatsByChar?: Partial<Record<CharacterId, DialogueBeat[]>>;
  rewards: {
    cultivation: number;
    spiritStones: number;
    itemId?: string;
    relationBonus?: Partial<Record<CharacterId, number>>;
    flag?: string;
  };
}

/** 所有主线剧情完全从外置 JSON 文件（content/story/main-quests.json）加载，绝不写死在代码中 */
export const MAIN_QUEST_STEPS: MainQuestStepDef[] = loadMainQuestStepsFromJson();

/** 保留空数组兼容旧引用 */
export interface TenDayLetterDef {
  senderId: CharacterId;
  title: string;
  body: string;
  rewardText: string;
  cultivation?: number;
  spiritStones?: number;
  relationDelta?: number;
  itemId?: string;
}

export const TEN_DAY_LETTERS: TenDayLetterDef[] = [];

/** 当面叙话剧本全部由外置 JSON（content/story/encounters-and-cheats.json）加载 */
export const FUNNY_DATE_SCRIPTS = FACE_TO_FACE_SCRIPTS;
