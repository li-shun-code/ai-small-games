import type { CharacterId, MoodType, RegionId, SceneId, XiuxianSaveState } from '../types';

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
    | 'fight_wild_boss';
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
  /** 世界舆图百分比坐标（用于绘制九州方位与灵脉航线） */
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
  /** 若为野外妖地，绑定盘踞于此的主线/悬赏妖兽 ID */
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
    featuredResidents: ['shen_yanqiu', 'jiang_zhiwei', 'su_wanxing', 'taisu_zhenren'],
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
    subtitle: '隐于幽雾古松间的观星秘宗，执掌天机星仪与上古典籍。',
    bgUrl: './assets/games/wendao-hongchen/bg_youwei_star_pavilion.webp',
    mapX: 52,
    mapY: 16,
    connections: ['taisu_sect', 'feiyue_palace', 'outer_wilds'],
    accentColor: '#38bdf8',
    badgeTone: 'sky',
    featuredResidents: ['yun_qingluo', 'mo_xuanzi'],
    scenes: ['youwei_star_pavilion', 'moying_library'],
  },
  {
    id: 'cangming_market',
    name: '沧溟蜃楼',
    title: '东南海市 · 仙界商盟',
    factionTag: '坊市商盟',
    subtitle: '万灯不夜的仙侠第一坊市，夜市淘宝、云崖赌石与黑市暗流皆聚于此。',
    bgUrl: './assets/games/wendao-hongchen/bg_mirage_market.webp',
    mapX: 80,
    mapY: 66,
    connections: ['taisu_sect', 'jinhuo_forge', 'outer_wilds'],
    accentColor: '#f59e0b',
    badgeTone: 'amber',
    featuredResidents: ['xie_fuguang', 'jiu_niang', 'xiao_chen'],
    scenes: ['mirage_market', 'mirage_treasure_hall', 'tingchao_teahouse'],
  },
  {
    id: 'jinhuo_forge',
    name: '烬火锻庭',
    title: '西南赤谷 · 器道剑宗',
    factionTag: '锻兵名门',
    subtitle: '熔岩与剑意交织的炼器圣地，神兵锻魂与百炼试剑名震九霄。',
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
    subtitle: '血月悬空的奇诡宫阙，规矩唯论强弱与筹码，高风险伴随高回报。',
    bgUrl: './assets/games/wendao-hongchen/bg_feiyue_main_hall.webp',
    mapX: 18,
    mapY: 26,
    connections: ['taisu_sect', 'youwei_pavilion', 'jinhuo_forge'],
    accentColor: '#f43f5e',
    badgeTone: 'crimson',
    featuredResidents: ['murong_fei'],
    scenes: ['feiyue_main_hall', 'blood_moon_altar'],
  },
  {
    id: 'outer_wilds',
    name: '九霄外域 · 妖地秘境',
    title: '东荒险境 · 讨妖历练',
    factionTag: '野外妖地',
    subtitle: '宗门护山大阵之外的荒野与上古星渊，诸方大妖盘踞于此，须御剑亲赴讨伐。',
    bgUrl: './assets/games/wendao-hongchen/bg_wild_bamboo_forest.webp',
    mapX: 82,
    mapY: 26,
    connections: ['taisu_sect', 'youwei_pavilion', 'cangming_market'],
    accentColor: '#34d399',
    badgeTone: 'jade',
    featuredResidents: ['shen_yanqiu', 'pei_shuying'],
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
    subtitle: '悬崖古殿与巨型黄金星盘，宗门中枢与神识巡查所在',
    bgUrl: './assets/games/wendao-hongchen/bg_taisu_terrace.webp',
    locationLabel: '太素观星阁 · 太素星台',
    residents: ['shen_yanqiu', 'yun_qingluo', 'su_wanxing', 'taisu_zhenren'],
    defaultSpeaker: 'shen_yanqiu',
    quickTag: '主线中枢 · 神识辨妖',
    accentColor: '#fbbf24',
    actions: [
      { id: 'meditate', label: '观星挂机打坐', desc: '消耗 1 精力，修为大涨 + 稳固心境', apCost: 1 },
      { id: 'open_scan', label: '神识辨妖找伪人', desc: '消耗 1 精力，扫描灵脉揪出潜伏画皮妖修', apCost: 1 },
      { id: 'date_chat', label: '找红颜唠嗑整活', desc: '消耗 1 精力，互动涨好感', apCost: 1 },
      { id: 'banquet_oath', label: '出席星台盛会', desc: '触发星灯夜宴大典', apCost: 0 },
    ],
  },
  {
    id: 'taisu_main_hall',
    regionId: 'taisu_sect',
    kind: 'hall',
    name: '太素大殿',
    subtitle: '掌门太素真人议事正殿，参悟宗门心法与汇报星潮军情',
    bgUrl: './assets/games/wendao-hongchen/bg_taisu_main_hall.webp',
    locationLabel: '太素观星阁 · 太素大殿',
    residents: ['taisu_zhenren', 'gu_changfeng', 'shen_yanqiu'],
    defaultSpeaker: 'taisu_zhenren',
    quickTag: '掌门正殿 · 心法参悟',
    accentColor: '#eab308',
    actions: [
      { id: 'meditate', label: '大殿听道悟法', desc: '消耗 1 精力，聆听掌门讲道提升修为与心境', apCost: 1 },
      { id: 'date_chat', label: '向掌门/长老请益', desc: '消耗 1 精力，交流宗门要务增进情谊', apCost: 1 },
    ],
  },
  {
    id: 'herb_garden',
    regionId: 'taisu_sect',
    kind: 'hall',
    name: '百草悬圃',
    subtitle: '云雾仙药圃与白玉小径，姜知微与白芷培育奇花的丹药基地',
    bgUrl: './assets/games/wendao-hongchen/bg_herb_garden.webp',
    locationLabel: '太素观星阁 · 百草悬圃',
    residents: ['jiang_zhiwei', 'bai_zhi', 'su_wanxing'],
    defaultSpeaker: 'jiang_zhiwei',
    quickTag: '采摘灵草 · 奇迹炼丹',
    accentColor: '#34d399',
    actions: [
      { id: 'gather_herb', label: '采摘星露草', desc: '消耗 1 精力，采集灵草并赚取灵石', apCost: 1 },
      { id: 'refine_pill', label: '奇迹控火炼丹', desc: '消耗 1 精力，3轮控火拼手速：九纹仙丹或爆笑炸炉', apCost: 1 },
      { id: 'date_chat', label: '陪师妹摸鱼喝茶', desc: '消耗 1 精力，好感飙升', apCost: 1 },
    ],
  },
  {
    id: 'snow_sword_peak',
    regionId: 'taisu_sect',
    kind: 'hall',
    name: '剑雪峰',
    subtitle: '万仞飞雪绝壁，高冷剑仙沈砚秋练剑与山海誓约所在',
    bgUrl: './assets/games/wendao-hongchen/bg_snow_sword_peak.webp',
    locationLabel: '太素观星阁 · 剑雪峰',
    residents: ['shen_yanqiu', 'lu_hanzhou', 'pei_shuying'],
    defaultSpeaker: 'shen_yanqiu',
    quickTag: '剑意试炼 · 雪夜誓约',
    accentColor: '#7dd3fc',
    actions: [
      { id: 'sword_practice', label: '雪崖练剑悟道', desc: '消耗 1 精力，修为与剑意大涨', apCost: 1 },
      { id: 'date_chat', label: '逗高冷师姐破功', desc: '消耗 1 精力，沈砚秋好感大涨', apCost: 1 },
      { id: 'banquet_oath', label: '许下山海道侣誓约', desc: '与羁绊最深红颜结为道侣', apCost: 0 },
    ],
  },
  {
    id: 'tianji_workshop',
    regionId: 'taisu_sect',
    kind: 'hall',
    name: '天机器阁',
    subtitle: '苏晚星主持的星阵机关工坊，悬浮齿轮与星轨阵列日夜运转',
    bgUrl: './assets/games/wendao-hongchen/bg_tianji_workshop.webp',
    locationLabel: '太素观星阁 · 天机器阁',
    residents: ['su_wanxing', 'gu_changfeng'],
    defaultSpeaker: 'su_wanxing',
    quickTag: '阵法工坊 · 机关推演',
    accentColor: '#60a5fa',
    actions: [
      { id: 'meditate', label: '聚灵星阵挂机', desc: '消耗 1 精力，借多线程聚灵阵暴涨修为', apCost: 1 },
      { id: 'open_scan', label: '星阵灵脉扫描', desc: '消耗 1 精力，排查宗门异常妖气', apCost: 1 },
      { id: 'date_chat', label: '帮苏首席联调阵法', desc: '消耗 1 精力，苏晚星好感飙升', apCost: 1 },
    ],
  },
  {
    id: 'battle_arena',
    regionId: 'taisu_sect',
    kind: 'hall',
    name: '演武场',
    subtitle: '星海盘龙浮空擂台，宗门日常切磋与 16 大自由悬赏试炼场',
    bgUrl: './assets/games/wendao-hongchen/bg_battle_arena.webp',
    locationLabel: '太素观星阁 · 演武场',
    residents: ['pei_shuying', 'lu_hanzhou', 'shen_yanqiu'],
    defaultSpeaker: 'pei_shuying',
    quickTag: '16大悬赏 · 秘境搜打撤',
    accentColor: '#f43f5e',
    actions: [
      { id: 'open_arena', label: '开启自由讨妖悬赏', desc: '7位红颜自由编队 + 自动战斗与2倍速', apCost: 0 },
      { id: 'open_secret_realm', label: '星渊秘境搜打撤', desc: '消耗 1 精力，5层高危寻宝随时安全撤离', apCost: 1 },
      { id: 'sword_practice', label: '擂台热身切磋', desc: '消耗 1 精力，涨修为练手感', apCost: 1 },
    ],
  },

  // ==================== 二、沧溟蜃楼（3处） ====================
  {
    id: 'mirage_market',
    regionId: 'cangming_market',
    kind: 'hall',
    name: '云崖夜市',
    subtitle: '灯火璀璨的仙侠步行街，坊市淘宝、赌石盲盒与话术暗访地',
    bgUrl: './assets/games/wendao-hongchen/bg_mirage_market.webp',
    locationLabel: '沧溟蜃楼 · 云崖夜市',
    residents: ['xie_fuguang', 'murong_fei', 'jiu_niang'],
    defaultSpeaker: 'xie_fuguang',
    quickTag: '坊市淘宝 · 云崖赌石',
    accentColor: '#f59e0b',
    actions: [
      { id: 'open_shop', label: '逛坊市砍价淘宝', desc: '买丹药与女主最爱礼物（不耗精力）', apCost: 0 },
      { id: 'open_gamble', label: '云崖赌石开盲盒', desc: '一刀天堂一刀地狱，切出太古星髓暴富（不耗精力）', apCost: 0 },
      { id: 'investigate_market', label: '话术说服套情报', desc: '消耗 1 精力，心理博弈击穿黑市眼线防线', apCost: 1 },
      { id: 'date_chat', label: '和夜市佳人唠嗑', desc: '消耗 1 精力，互动涨好感', apCost: 1 },
    ],
  },
  {
    id: 'mirage_treasure_hall',
    regionId: 'cangming_market',
    kind: 'hall',
    name: '蜃楼珍宝阁',
    subtitle: '沧溟商盟核心拍卖行与奇珍阁，谢扶光坐镇迎客',
    bgUrl: './assets/games/wendao-hongchen/bg_mirage_treasure_hall.webp',
    locationLabel: '沧溟蜃楼 · 蜃楼珍宝阁',
    residents: ['xie_fuguang', 'xiao_chen'],
    defaultSpeaker: 'xie_fuguang',
    quickTag: '奇珍交易 · 高阶赌石',
    accentColor: '#fbbf24',
    actions: [
      { id: 'open_shop', label: '浏览珍宝阁货架', desc: '选购丹药与红颜挚爱礼物（不耗精力）', apCost: 0 },
      { id: 'open_gamble', label: '贵宾室切太古原石', desc: '高倍率赌石盲盒（不耗精力）', apCost: 0 },
      { id: 'date_chat', label: '与谢大掌柜谈生意', desc: '消耗 1 精力，谢扶光好感大涨', apCost: 1 },
    ],
  },
  {
    id: 'tingchao_teahouse',
    regionId: 'cangming_market',
    kind: 'hall',
    name: '听潮茶寮',
    subtitle: '临崖听涛的江湖情报站，九娘煮茶笑看九霄风云',
    bgUrl: './assets/games/wendao-hongchen/bg_tingchao_teahouse.webp',
    locationLabel: '沧溟蜃楼 · 听潮茶寮',
    residents: ['jiu_niang', 'xie_fuguang'],
    defaultSpeaker: 'jiu_niang',
    quickTag: '江湖情报 · 话术博弈',
    accentColor: '#d97706',
    actions: [
      { id: 'investigate_market', label: '茶寮暗访套情报', desc: '消耗 1 精力，话术博弈挖掘各方秘闻', apCost: 1 },
      { id: 'date_chat', label: '品茗听九娘讲八卦', desc: '消耗 1 精力，提升好感与心境', apCost: 1 },
    ],
  },

  // ==================== 三、烬火锻庭（2殿） ====================
  {
    id: 'jinhuo_forge_hall',
    regionId: 'jinhuo_forge',
    kind: 'hall',
    name: '赤炎锻魂殿',
    subtitle: '地火奔涌的巨型炼器神殿，裴烈与裴疏影淬炼神兵之处',
    bgUrl: './assets/games/wendao-hongchen/bg_jinhuo_forge_hall.webp',
    locationLabel: '烬火锻庭 · 赤炎锻魂殿',
    residents: ['pei_shuying', 'pei_lie'],
    defaultSpeaker: 'pei_shuying',
    quickTag: '地火淬兵 · 剑意精进',
    accentColor: '#fb7185',
    actions: [
      { id: 'sword_practice', label: '借地火淬炼剑意', desc: '消耗 1 精力，修为与战意同步飙升', apCost: 1 },
      { id: 'date_chat', label: '找裴疏影侃锻造黑科技', desc: '消耗 1 精力，裴疏影好感大涨', apCost: 1 },
    ],
  },
  {
    id: 'bailian_sword_stage',
    regionId: 'jinhuo_forge',
    kind: 'hall',
    name: '百炼试剑台',
    subtitle: '赤岩峡谷间的悬空古剑台，剑修切磋与讨妖热身圣地',
    bgUrl: './assets/games/wendao-hongchen/bg_bailian_sword_stage.webp',
    locationLabel: '烬火锻庭 · 百炼试剑台',
    residents: ['pei_shuying', 'pei_lie'],
    defaultSpeaker: 'pei_shuying',
    quickTag: '试剑演武 · 自由悬赏',
    accentColor: '#f97316',
    actions: [
      { id: 'sword_practice', label: '峡谷重剑切磋', desc: '消耗 1 精力，大幅提升修为', apCost: 1 },
      { id: 'open_arena', label: '试剑台悬赏挑战', desc: '自由编队挑战 16 大妖兽', apCost: 0 },
    ],
  },

  // ==================== 四、幽微斋（2殿） ====================
  {
    id: 'youwei_star_pavilion',
    regionId: 'youwei_pavilion',
    kind: 'hall',
    name: '观星秘阁',
    subtitle: '云雾缭绕的水镜星台，云清洛在此夜观天象推演星潮',
    bgUrl: './assets/games/wendao-hongchen/bg_youwei_star_pavilion.webp',
    locationLabel: '幽微斋 · 观星秘阁',
    residents: ['yun_qingluo', 'mo_xuanzi'],
    defaultSpeaker: 'yun_qingluo',
    quickTag: '星象占卜 · 神识辨妖',
    accentColor: '#38bdf8',
    actions: [
      { id: 'meditate', label: '水镜观星吐纳', desc: '消耗 1 精力，修为与心境双涨', apCost: 1 },
      { id: 'open_scan', label: '星仪神识辨妖', desc: '消耗 1 精力，借星仪揪出潜伏伪人', apCost: 1 },
      { id: 'date_chat', label: '陪清洛仙子数星星', desc: '消耗 1 精力，云清洛好感飙升', apCost: 1 },
    ],
  },
  {
    id: 'moying_library',
    regionId: 'youwei_pavilion',
    kind: 'hall',
    name: '墨影藏经楼',
    subtitle: '万卷竹简与玉册悬空的古楼，墨玄子镇守上古秘录',
    bgUrl: './assets/games/wendao-hongchen/bg_moying_library.webp',
    locationLabel: '幽微斋 · 墨影藏经楼',
    residents: ['mo_xuanzi', 'yun_qingluo'],
    defaultSpeaker: 'mo_xuanzi',
    quickTag: '古籍研读 · 阵法推演',
    accentColor: '#818cf8',
    actions: [
      { id: 'meditate', label: '研读太古星轨古卷', desc: '消耗 1 精力，稳固心境并提升修为', apCost: 1 },
      { id: 'date_chat', label: '与墨玄子探讨阵理', desc: '消耗 1 精力，结交隐世长老', apCost: 1 },
    ],
  },

  // ==================== 五、绯月魔宫（2殿） ====================
  {
    id: 'feiyue_main_hall',
    regionId: 'feiyue_palace',
    kind: 'hall',
    name: '绯月大殿',
    subtitle: '赤月照耀的玄黑玉殿，绯月少宫主慕容绯斜倚王座',
    bgUrl: './assets/games/wendao-hongchen/bg_feiyue_main_hall.webp',
    locationLabel: '绯月魔宫 · 绯月大殿',
    residents: ['murong_fei'],
    defaultSpeaker: 'murong_fei',
    quickTag: '魔宫主殿 · 少主对谈',
    accentColor: '#f43f5e',
    actions: [
      { id: 'date_chat', label: '与绯月少宫主交锋', desc: '消耗 1 精力，慕容绯好感飙升', apCost: 1 },
      { id: 'open_gamble', label: '魔宫玄石豪赌', desc: '绯月特供原石盲盒（不耗精力）', apCost: 0 },
      { id: 'sword_practice', label: '魔焰切磋悟道', desc: '消耗 1 精力，实战提升修为', apCost: 1 },
    ],
  },
  {
    id: 'blood_moon_altar',
    regionId: 'feiyue_palace',
    kind: 'hall',
    name: '血月秘坛',
    subtitle: '绯月魔宫深处的古祭坛，连接星渊裂隙的高危秘境入口',
    bgUrl: './assets/games/wendao-hongchen/bg_blood_moon_altar.webp',
    locationLabel: '绯月魔宫 · 血月秘坛',
    residents: ['murong_fei'],
    defaultSpeaker: 'murong_fei',
    quickTag: '秘境搜打撤 · 魔火淬体',
    accentColor: '#e11d48',
    actions: [
      { id: 'open_secret_realm', label: '潜入血月星渊搜打撤', desc: '消耗 1 精力，5层高危寻宝见好就收', apCost: 1 },
      { id: 'meditate', label: '赤月引煞炼心', desc: '消耗 1 精力，高收益打坐吐纳', apCost: 1 },
    ],
  },

  // ==================== 六、九霄外域 · 妖地秘境（4处主线讨妖点） ====================
  {
    id: 'wild_cliff_slope',
    regionId: 'outer_wilds',
    kind: 'wild',
    name: '云崖荒坡',
    subtitle: '太素山门之外的乱石荒坡，受星潮惊扰的【云崖星煞妖狼】盘踞于此',
    bgUrl: './assets/games/wendao-hongchen/bg_wild_cliff_slope.webp',
    locationLabel: '九霄外域 · 云崖荒坡',
    residents: ['shen_yanqiu', 'jiang_zhiwei'],
    defaultSpeaker: 'shen_yanqiu',
    quickTag: '妖兽盘踞 · 云崖星煞妖狼',
    accentColor: '#f59e0b',
    wildEncounterId: 'cliff_wolf',
    actions: [
      { id: 'fight_wild_boss', label: '迎战【云崖星煞妖狼】', desc: '编队红颜讨伐盘踞此地的妖狼（不耗精力）', apCost: 0 },
      { id: 'gather_herb', label: '荒坡搜寻野灵草', desc: '消耗 1 精力，顺手采药赚灵石', apCost: 1 },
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
    residents: ['jiang_zhiwei', 'xie_fuguang'],
    defaultSpeaker: 'jiang_zhiwei',
    quickTag: '妖兽盘踞 · 九尾赤狐妖',
    accentColor: '#10b981',
    wildEncounterId: 'bamboo_fox_demon',
    actions: [
      { id: 'fight_wild_boss', label: '讨伐【九尾赤狐妖】', desc: '编队红颜迎战百年九尾赤狐（不耗精力）', apCost: 0 },
      { id: 'open_scan', label: '林中神识搜踪', desc: '消耗 1 精力，扫描竹林隐藏妖气', apCost: 1 },
    ],
  },
  {
    id: 'wild_cold_abyss',
    regionId: 'outer_wilds',
    kind: 'wild',
    name: '寒潭秘境',
    subtitle: '雷云密布的冰封深潭，破封而出的【玄冥黑蛟】在此兴风作浪',
    bgUrl: './assets/games/wendao-hongchen/bg_wild_cold_abyss.webp',
    locationLabel: '九霄外域 · 寒潭秘境',
    residents: ['pei_shuying', 'shen_yanqiu'],
    defaultSpeaker: 'pei_shuying',
    quickTag: '妖兽盘踞 · 玄冥黑蛟',
    accentColor: '#38bdf8',
    wildEncounterId: 'abyss_flood_dragon',
    actions: [
      { id: 'fight_wild_boss', label: '斩杀【玄冥黑蛟】', desc: '编队红颜讨伐寒潭黑蛟（不耗精力）', apCost: 0 },
      { id: 'open_secret_realm', label: '寒潭深处搜打撤', desc: '消耗 1 精力，探寻潭底沉没秘宝', apCost: 1 },
    ],
  },
  {
    id: 'wild_star_abyss',
    regionId: 'outer_wilds',
    kind: 'wild',
    name: '九霄星渊',
    subtitle: '九天星海裂隙之巅，【太古星渊苍龙】苏醒于万丈金光之中',
    bgUrl: './assets/games/wendao-hongchen/bg_wild_star_abyss.webp',
    locationLabel: '九霄外域 · 九霄星渊',
    residents: ['shen_yanqiu', 'yun_qingluo', 'murong_fei'],
    defaultSpeaker: 'shen_yanqiu',
    quickTag: '终局BOSS · 太古星渊苍龙',
    accentColor: '#eab308',
    wildEncounterId: 'celestial_star_dragon',
    actions: [
      { id: 'fight_wild_boss', label: '终极决战【太古星渊苍龙】', desc: '携道侣与红颜共战太古真龙（不耗精力）', apCost: 0 },
      { id: 'open_secret_realm', label: '星渊裂隙探宝', desc: '消耗 1 精力，5层星渊秘境搜打撤', apCost: 1 },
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
  styleTag: '现代整活' | '正经修仙' | '嘴甜撩人';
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

export const MAIN_QUEST_STEPS: MainQuestStepDef[] = [
  // ==================== 第一幕：社畜魂穿修仙界 ====================
  {
    index: 0,
    act: 1,
    actTitle: '第一幕 · 社畜魂穿修仙界',
    title: '初登星台：刚穿越就派急单？',
    cutsceneId: 'opening_transmigrate',
    introScene: 'taisu_terrace',
    introBeats: [
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '旁白 · 凌晨三点十七分',
        mood: 'neutral',
        hidePortrait: true,
        text: '写字楼二十八层的日光灯管发出细微的电流嗡鸣。你死死盯着屏幕上名为《Q4 业务复盘终极最终不改了版_v18.pptx》的文档，刚把最后一页饼图对齐，胸口猛地一沉，眼前一黑，整个人直挺挺地栽倒在机械键盘上。',
      },
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '旁白 · 魂穿九霄',
        mood: 'surprised',
        hidePortrait: true,
        text: '预想中的救护车鸣笛没有响起。取而代之的，是猎猎呼啸的高空罡风，与一股清冽得近乎刺骨的松雪香气。你猛地睁开眼——头顶不是惨白的天花板，而是低垂到仿佛伸手就能掬起一捧星沙的璀璨银河！身下是一座悬于万丈云海绝崖之巅的白玉古台，正中悬浮着一尊直径十丈的黄金星盘，无数星纹正像失控的代码流般疯狂乱闪。',
      },
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '你的内心 OS',
        mood: 'surprised',
        hidePortrait: true,
        text: '你一个鲤鱼打挺坐起身，狠狠掐了一把大腿——疼得龇牙咧嘴。再一摸裤兜，陪伴三年的智能手机没了，取而代之的是一块温热发光、中间居然还能像翻盖机一样对折的青色玉简，屏幕正中央还诡异地跳动着一个“电量 12%”的星辰符文。你刚在心里狂喊一声“卧槽真穿越了，明天早会彻底不用开了”，一道凛冽霜雪剑风已贴着你的鼻尖三寸稳稳停住！',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'angry',
        text: '“好大的胆子。”冷若冰泉的女声在夜风中响起。月光洒在执剑少女身上，她一袭素白剑袍不染尘埃，长发以一根霜玉簪高高束起，眉目清隽得如同雪峰孤松，此刻却带着毫不掩饰的寒意，“新入外门不过三日，竟敢私闯太素星台重地，还在阵眼边席地酣睡？”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'worried',
        text: '她目光一扫，落在你手里亮着微光的奇怪折叠玉简上，柳眉微不可察地蹙紧了一分：“手里攥着块不知从哪座废炉里捡来的残次传音玉简，却对身后的星盘异动视若无睹——你听不见星轨在悲鸣么？”',
      },
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '旁白 · 星盘异象',
        mood: 'neutral',
        hidePortrait: true,
        text: '你顺着她的目光回头一看，头皮顿时发麻：那座十丈宽的黄金星盘此刻正发出低沉的“嗡嗡”震颤，边缘几处阵眼溢出了丝丝缕缕不祥的暗青色雾气。奇怪的是，当你握紧怀里那块“折叠屏玉简”时，玉简居然跟着星盘的频率共振起来，微微发烫，硬生生吸走了一小缕暗青雾气！',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'surprised',
        text: '执剑少女显然也捕捉到了这一瞬间的灵气波动，清冷眸子里闪过一丝极快的错愕，剑尖微微压低了半寸：“……你的灵脉，竟能与太素星盘产生微弱共鸣？怪不得护山禁制方才没有直接把你震下云崖。”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'neutral',
        text: '她迅速收敛异色，恢复了那副公事公办、一丝不苟的冰山模样：“我是听雪剑坪代执剑，沈砚秋。今夜星潮提前躁动，星盘东侧阵眼的星露灵液已消耗殆尽，若一个时辰内补不上新鲜灵草，整座观星台的聚灵大阵都会跟着过载。”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'angry',
        text: '“既然你撞进了此地，又未被星盘排斥，便由你立刻前往东侧绝崖的【百草悬圃】，寻灵植司采一株新鲜【星露草】回来稳住阵眼。若是误了时辰，按《太素门规》第三十七条，罚抄《太素清心诀》三百遍，外加扣发本月全部灵石月例。”',
      },
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '你的内心 OS',
        mood: 'worried',
        hidePortrait: true,
        text: '好家伙，刚逃离互联网大厂的 996，落地修仙界不到三分钟就喜提“半夜加急需求 + 绩效扣款警告”！眼前这位高冷剑仙师姐长得确实是电影女主级别的绝色，但发号施令的架势怎么比我们部门总监还压迫感拉满啊……',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“师姐，刚入职第一天半夜就派急单，这算加班给双倍灵石吗？”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'surprised',
            text: '沈砚秋握剑的手腕明显僵了半拍，那双向来古井无波的清冷凤眸里浮现出货真价实的茫然：“……‘入职’？‘加斑’？你方才从云阶摔下来，把神识摔错乱了不成？”',
          },
          {
            speakerId: 'shen_yanqiu',
            speakerLabel: '你的解释',
            mood: 'neutral',
            hidePortrait: true,
            text: '你一本正经地掰着指头给她科普：“意思就是，大晚上不睡觉给宗门干活，得有额外辛苦费，不然底下打工人——呃，外门弟子容易道心不稳！”',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'neutral',
            text: '沈砚秋沉默了两息，竟真的认真思索了一瞬，随即反手“锵”一声将长剑归鞘，冷着脸丢出一句：“太素观星阁赏罚分明，从不白使唤弟子。你把星露草平安带回，我亲自去司天星台顾长风长老处替你记一笔乙等宗门功勋，另赏四十五块下品灵石——绝不克扣。”',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'happy',
            text: '转身查看星盘前，她背对着你极轻地补了一句：“……不过你这‘道心不稳’的借口，倒比往年那些装病偷懒的弟子新鲜些。快去，别真拖到星盘过载。”',
          },
        ],
        relationBonus: 6,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“仙侠世界的画质也太顶了！师姐放心，你的事我全权包办！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'shy',
            text: '夜风拂过，沈砚秋白皙的耳尖肉眼可见地染上一抹极淡的绯红。她飞快别过脸望向远处云海，清冷的声线略微紧绷了半分：“满嘴胡言乱语……什么‘画质’，什么‘我的事’？稳住星盘乃是整个太素观星阁的公事，休得轻浮！”',
          },
          {
            speakerId: 'shen_yanqiu',
            speakerLabel: '你的观察',
            mood: 'neutral',
            hidePortrait: true,
            text: '嘴上说着严厉的训斥，可你分明看见她刚才还架在你鼻尖前的霜雪长剑，已经悄无声息地收回了剑鞘，连周身那股冻得人发抖的凛冽剑气都散去了大半。',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'neutral',
            text: '沈砚秋轻咳一声，强行维持着大师姐的威严：“少在这里贫嘴耽误功夫。去【百草悬圃】报我的名字，找灵植司首席姜知微师妹领一株带露星露草，速去速回。”',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'shy',
            text: '见你转身要跑，她又忍不住低声叮嘱了一句：“……东崖云梯夜里起雾湿滑，你不过炼气初期修为，走慢些，莫踩空了。”',
          },
        ],
        relationBonus: 8,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '正经修仙',
        branchTag: '躺平摸鱼BE',
        endingId: 'be_broom_50_years',
        label: '“刚穿越就 996？我选择当场躺平罢工，爱谁采谁采！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'angry',
            text: '空气瞬间凝固。沈砚秋眉峰骤冷，看着你往白玉地砖上一躺摆出“大”字形的架势，气极反笑：“好，很好。本代执剑执掌剑坪十年，还是头一回见到敢在星台大阵前公然躺平罢工的外门弟子。”',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'angry',
            text: '剑鞘快如闪电地在你脑门上敲出一个响亮的脆响，紧接着一把三米长、刻满除尘阵纹的玄铁星辰扫帚稳稳砸进你怀里！',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'neutral',
            text: '“既然你如此看重作息、不愿参与宗门急务，那太素星台未来五十年的落叶、积雪与星尘清扫，便由你一人全权负责——辰时上工、酉时下工，包吃包住，绝不加班。”',
          },
          {
            speakerId: 'shen_yanqiu',
            speakerLabel: '翻车结局触发',
            mood: 'surprised',
            hidePortrait: true,
            text: '你在漫天星海与沈师姐冷漠的注视下，含泪开启了为期五十年的《太素扫地僧》生涯……（提示：可随时从树状故事线一键回溯重选！）',
          },
        ],
        relationBonus: -2,
        alignmentKey: 'cunning',
      },
    ],
    objectiveSummary: '前往「百草悬圃」，点击【采摘星露草】',
    nextCtaLabel: '🌿 立刻前往【百草悬圃】采摘星露草',
    targetScene: 'herb_garden',
    highlightAction: 'gather_herb',
    checkCompleted: (s) => Boolean(s.worldFlags.q1_herb_gathered),
    turnInScene: 'herb_garden',
    turnInBeats: [
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '百草悬圃 · 云雾花海',
        mood: 'happy',
        hidePortrait: true,
        text: '沿着悬崖白玉云梯一路小跑来到百草悬圃，扑面而来的是沁人心脾的药草清香。层层叠叠的悬浮梯田上种满了散发幽蓝微光的星露草，晨雾在花瓣间流淌，美得不像凡间。你按着记忆找到露珠最饱满的一株，屏住呼吸利落地连根带露摘进玉匣。',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'happy',
        text: '“哇！好稳的手速，连叶片上最容易滚落的寅时星露都没抖掉半滴！”你刚合上玉匣，旁边半人高的灵花丛“哗啦”一晃，钻出一个杏黄罗裙、发髻间别着星花步摇的明媚少女。她笑得眉眼弯弯，像一团驱散夜寒的暖阳，“你就是沈师姐派来的新师弟吧？我是灵植司首席姜知微！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'surprised',
        text: '她凑近嗅了嗅你手里的玉匣，鼻尖微动，忽然轻声低咳了两下，指尖下意识按住左胸心口，随即又飞快放下手，笑盈盈地掩饰道：“咳咳，夜里露水重了些。对了师弟，你该不会打算把这株生星露草直接拎上太素星台吧？”',
      },
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '你的疑惑',
        mood: 'neutral',
        hidePortrait: true,
        text: '你挠了挠头：“沈师姐让我速去速回，不是直接插进星盘阵眼就行吗？”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'happy',
        text: '姜知微噗嗤一笑，摇着食指像个小老师似的科普起来：“哎呀，沈师姐是剑修，只管砍妖镇阵，哪懂咱们丹药灵植的门道呀！山顶罡风这么烈，生星露草一路吹上去，药效至少散掉六成，填进阵眼也撑不过两炷香！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'surprised',
        text: '她眼珠一转，拉着你的袖子就往药圃中央的白玉石亭拽，语气满是跃跃欲试：“不如咱俩趁着露水新鲜，现场把这株星露草炼成一枚【星露凝气丹】！丹药锁灵十倍不止，沈师姐见了不光不会怪你晚了半刻钟，说不定还会对你刮目相看呢！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'happy',
        text: '“走走走，我的青铜小丹炉正好温着灵火呢！顺便让我看看，被沈师姐亲自点名派急单的新师弟，到底藏着什么真本事！”',
      },
    ],
    rewards: {
      cultivation: 30,
      spiritStones: 45,
      relationBonus: { jiang_zhiwei: 8, shen_yanqiu: 4 },
      flag: 'q1_done',
    },
  },
  {
    index: 1,
    act: 1,
    actTitle: '第一幕 · 社畜魂穿修仙界',
    title: '药园试丹：手冲咖啡式炼丹法',
    introScene: 'herb_garden',
    introBeats: [
      {
        speakerId: 'jiang_zhiwei',
        mood: 'happy',
        text: '石亭中央，姜知微“咚”地搬出一尊雕着百草云纹的青铜小丹炉，拍了拍温热的炉身，眼里闪着跃跃欲试的光：“炼丹最讲究灵火控温！咱们外门新弟子头一回开炉，十个里有九个不是把药液烧成焦炭，就是直接炸炉变成黑炭头——”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'shy',
        text: '她偷偷吐了吐舌头，小声补充了一句：“其实我刚入门那会儿也炸飞过师父一顶丹炉盖，到现在藏经阁白芷师姐还拿这事笑话我呢。不过我看师弟刚才采药手法那么稳，今天一定能一次成丹！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '你的内心 OS',
        mood: 'surprised',
        hidePortrait: true,
        text: '你蹲下身，绕着这尊传说中的修仙青铜丹炉仔细观察了一圈：底部是可调节大小的灵石风门，炉壁刻着三档导热温度刻度，炉顶还有个泄压排气孔……好家伙，这构造说白了不就是古风高配版“带温控的手冲咖啡壶 + 空气炸锅”吗？！',
      },
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '旁白 · 现代社畜的咖啡魂',
        mood: 'neutral',
        hidePortrait: true,
        text: '想当年你在现代公司为了提神醒脑，硬生生把自己练成了茶水间首席手冲咖啡大师：92℃ 水温、分段闷蒸、黄金萃取率、精准控时……炼丹的本质不就是“灵草高温萃取 + 真空浓缩成丸”嘛！',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'worried',
        text: '姜知微替你仔细理了理略显宽大的外门袖口，指尖触到你手腕时微微有些发凉。她神色认真了几分，轻声叮嘱：“师弟，开炉后要经过三轮控火。若是发现炉内灵压蹿得太猛，千万别硬撑，听见炉盖‘嗡’响就赶紧收火，不然不光丹毁了，我种了三年的星露花田都要跟着遭殃啦。”',
      },
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '细节伏笔',
        mood: 'neutral',
        hidePortrait: true,
        text: '就在她低头替你摆好辅药时，你敏锐地注意到她藏在袖口里的手腕内侧，隐约有一道淡青色、仿佛枯枝般的细微裂纹，一闪即逝。她刚把那截手腕缩回袖中，便又扬起明媚灿烂的笑容望向你。',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'happy',
        text: '“好啦，星露草和辅药都投进去了！炉底灵火已经引燃，师弟，接下来就看你的控火手艺咯！”',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“放心，我按 92 度水温分段闷蒸的手冲秘法来控火！”',
        replyBeats: [
          {
            speakerId: 'jiang_zhiwei',
            mood: 'surprised',
            text: '姜知微杏眼瞬间瞪得溜圆，手里拿着的蒲扇都忘了扇：“九、九十二度？分段闷蒸？先用文火浸润药脉析出星露，再分三段提温锁香收丹……天哪！”',
          },
          {
            speakerId: 'jiang_zhiwei',
            mood: 'happy',
            text: '她猛地凑近半步，眼睛亮得像落进了两颗星辰：“这套控火理念我翻遍藏经阁《神农百草经》都没见过！师弟，你实话告诉我，你穿越——不对，你拜入太素前，莫非是哪位隐世丹尊的关门弟子？！”',
          },
          {
            speakerId: 'jiang_zhiwei',
            mood: 'happy',
            text: '“太厉害了！快点开炉让我开开眼界！要是真按你这‘手冲秘法’炼出极品丹，我把我压箱底私藏的【悬圃凝星茶】全分你一半！”',
          },
        ],
        relationBonus: 7,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“有这么可爱的师姐在旁边盯着，就算真炸炉我也心甘情愿！”',
        replyBeats: [
          {
            speakerId: 'jiang_zhiwei',
            mood: 'shy',
            text: '“哎呀你别突然说这种话呀！”姜知微白皙的脸颊“腾”地染上一片绯红，慌乱地拿蒲扇挡住半张脸，只露出一双亮晶晶的杏眼，“什么叫心甘情愿炸炉！真把炉子炸了，我就拿锅底灰把你画成一只大花猫！”',
          },
          {
            speakerId: 'jiang_zhiwei',
            mood: 'shy',
            text: '她小声嘟囔着放下蒲扇，嘴角却怎么也压不住地往上翘：“……而且炸了炉你还得留下来帮我给三亩药田除草赔罪，每天都得来百草悬圃报到，哼！”',
          },
          {
            speakerId: 'jiang_zhiwei',
            mood: 'happy',
            text: '“行啦别贫嘴了，灵火正好升到最佳火候，快专心控火吧，我在旁边替你把风！”',
          },
        ],
        relationBonus: 8,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '正经修仙',
        label: '“多谢姜师姐倾囊指点，我这就凝神静气开炉试丹！”',
        replyBeats: [
          {
            speakerId: 'jiang_zhiwei',
            mood: 'happy',
            text: '姜知微笑弯了眼，乖巧地退后半步，轻轻挥动灵扇替你稳住外围山风：“嗯嗯，稳住心神，盯紧炉火的绿色最佳区间，三轮控火只要不急不躁，肯定能成！”',
          },
          {
            speakerId: 'jiang_zhiwei',
            mood: 'neutral',
            text: '“等这炉丹成了，咱们趁热送回太素星台，保准让一向严厉的沈师姐都挑不出半点毛病！”',
          },
        ],
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '在「百草悬圃」点击【奇迹控火炼丹】',
    nextCtaLabel: '🔥 立即在百草悬圃【奇迹控火炼丹】',
    targetScene: 'herb_garden',
    highlightAction: 'refine_pill',
    checkCompleted: (s) => Boolean(s.worldFlags.q2_pill_refined),
    turnInScene: 'taisu_terrace',
    turnInBeats: [
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '太素星台 · 丹香扑鼻',
        mood: 'neutral',
        hidePortrait: true,
        text: '半刻钟后，你揣着温热莹润的瓷瓶快步奔回太素星台。刚一拔开瓶塞，一股清甜醇厚的星露丹香顺着晚风散开，竟让原本躁动不安的黄金星盘瞬间安静了一瞬！',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'surprised',
        text: '沈砚秋接过玉瓶倒出丹药细看。只见那枚星露凝气丹通体剔透，表面缠绕着三道匀称细腻的淡金丹纹，毫无半点焦躁火气。高冷剑仙的眸子里罕见地闪过一丝真正的惊艳：“三纹上品凝气丹……你没有直接交生草敷衍，反倒在这么短的时间内亲手将其炼成了丹？”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'happy',
        text: '她将丹药精准弹入星盘东侧阵眼。霎时间，一道柔和的蔚蓝星芒顺着阵纹流淌开来，暗青色煞气被迅速压回地底。沈砚秋长舒一口气，看向你的目光明显柔和了许多：“做得极好。比我预想的……强出太多。这是宗门答应的灵石与功勋，还有姜师妹托人捎来的凝星茶，收好。”',
      },
      {
        speakerId: 'su_wanxing',
        speakerLabel: '突如其来的社恐极客',
        mood: 'surprised',
        hidePortrait: true,
        text: '“等、等一下！！别动！千万别动！！”就在此时，一道略显慌乱的清脆女声从星盘底座后方传来。只见一名戴着精致单片灵镜、怀抱青铜算盘、眼下挂着两抹淡淡熬夜黑眼圈的青衣少女，像只受惊的仓鼠般猛地窜了出来，死死盯住你腰间！',
      },
      {
        speakerId: 'su_wanxing',
        mood: 'surprised',
        text: '“你腰上挂着的那块——能从中间对折、还会自己亮屏的青色玉简！”苏晚星激动得连说话都带上了气音，几乎把鼻尖凑到你腰带边，“它的外壳倒角、星纹天线阵列、还有那个总是误报电量的破代码……怎么长得一模一样，跟我三年前在天机器阁实验炸飞的【灵犀原型机 0.1 版】分毫不差？！”',
      },
      {
        speakerId: 'su_wanxing',
        speakerLabel: '你的内心 OS',
        mood: 'happy',
        hidePortrait: true,
        text: '卧槽？！原来老子穿越时随身带的“古代折叠屏手机”，竟然是这位修仙界女程序员当年实验炸飞的原型机？！难怪这玩意儿能和太素星盘产生共振！',
      },
      {
        speakerId: 'su_wanxing',
        mood: 'worried',
        text: '苏晚星刚要掏出鲁班星匣给你做“拆机固件检测”，星台东南角突然传来三声急促而沉重的青铜警钟！',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'angry',
        text: '沈砚秋神色骤凛，伸手一把拉住差点扑到你身上的苏晚星：“晚星师妹，拆玉简的事回头去天机器阁再议！三声急钟，是司天星台顾长风长老发来的外坊紧急线报！”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'worried',
        text: '她翻手展开一道飞剑传书，眉宇间凝起一层寒霜：“山脚下沧溟蜃楼管辖的【云崖夜市】今夜混进了携带外域妖气的神秘商贩，暗中在坊市倒卖不明邪物。我需留守星台防止星盘二次异动，你修为虽浅但胜在面生机敏——下山去【云崖夜市】置办些护身丹药礼物，顺便替宗门探探风声！”',
      },
    ],
    rewards: {
      cultivation: 35,
      spiritStones: 65,
      itemId: 'ningxing_tea',
      relationBonus: { shen_yanqiu: 6, jiang_zhiwei: 6, su_wanxing: 4 },
      flag: 'q2_done',
    },
  },
  {
    index: 2,
    act: 1,
    actTitle: '第一幕 · 社畜魂穿修仙界',
    title: '夜市风声：拼夕夕砍价震惊修仙界',
    introScene: 'mirage_market',
    introBeats: [
      {
        speakerId: 'xie_fuguang',
        speakerLabel: '云崖夜市 · 万灯不夜',
        mood: 'happy',
        hidePortrait: true,
        text: '沿着盘山灵石道走下云崖，喧嚣鼎沸的人间烟火瞬间将你包裹。这里便是沧溟蜃楼在太素山门外建起的修仙界第一不夜坊市——【云崖夜市】。十里长街悬满鎏金琉璃花灯，飞剑穿梭送货，烤灵鹿肉的焦香与极品灵茶的氤氲交织在一起，热闹得宛如大唐不夜城加赛博商业街。',
      },
      {
        speakerId: 'xie_fuguang',
        speakerLabel: '社畜的砍价肌肉记忆',
        mood: 'surprised',
        hidePortrait: true,
        text: '你一边不动声色地用神识留意着四周可疑气息，一边顺路停在一家丹药灵宝摊前。摊主见你是生面孔，笑眯眯张口就要八十块灵石买一瓶普通护心丹。你当场乐了，现代网购十年练就的砍价肌肉记忆瞬间觉醒：',
      },
      {
        speakerId: 'xie_fuguang',
        speakerLabel: '你的砍价名场面',
        mood: 'happy',
        hidePortrait: true,
        text: '“老板，这瓶丹药成色也就拼夕夕九块九水平，你开口八十灵石良心不会痛吗？这样吧，帮我砍一刀、凑个跨店满五十减二十、再送两片星露草当赠品，最后给我全场包邮——行我就立刻下单好评返现！”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'happy',
        text: '摊主被你这一连串听不懂但感觉极其亏本的黑话砸得目瞪口呆、脸色发绿。就在此时，头顶二楼雕花廊檐忽然传来一阵银铃般慵懒动人的轻笑：“噗哈哈哈——停停停，老王你脸都绿得像百草悬圃的青苔了！”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'happy',
        text: '一道绛紫云纱翩然落下，微风带起幽雅的沉水香。来人手执一柄玉骨鎏金扇，凤眸微挑、眼波流转间自带三分妩媚七分精明，哪怕站在灯火最盛处也瞬间成了整条街的焦点：“小道友，我走遍九霄浮洲三千海市，还是头一回听见‘砍一刀’和‘好评返现’这等绝妙商战话术。幸会，沧溟蜃楼雾隐楼少主，谢扶光。”',
      },
      {
        speakerId: 'murong_fei',
        speakerLabel: '糖葫芦摊前的红衣少女',
        mood: 'surprised',
        hidePortrait: true,
        text: '不远处卖冰糖葫芦的小摊前，一名披着玄黑暗红斗篷、眼尾点着一抹妖冶朱砂泪痣的绝色少女闻声回眸。她嘴里还叼着半颗裹满晶莹糖衣的山楂，精致的眉毛嫌弃地一挑。',
      },
      {
        speakerId: 'murong_fei',
        mood: 'angry',
        text: '“啧……太素观星阁现在都招的什么奇葩弟子，砍起价来比我们绯月魔宫黑市还狠。”她小声嘀咕了一句，见你敏锐地朝她望过来，耳尖莫名一热，立刻拉低兜帽、装出一副凶巴巴的模样瞪了你一眼，随即提着两串糖葫芦敏捷地消失在璀璨人群中。',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'surprised',
        text: '谢扶光似笑非笑地摇着骨扇，意味深长地瞥了眼那少女离去的方向，轻声低语：“连绯月魔宫那位娇蛮少宫主都乔装溜进了云崖夜市……看来今夜的太素山脚，比我想的还要热闹几分呢。”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'neutral',
        text: '她转过头，丹凤眼饶有兴致地上下打量着你，话锋一转却直戳要害：“太素弟子大半夜跑来夜市，既买丹药又四处打量暗巷，是沈砚秋派你来查‘妖气商贩’的吧？别急着否认，整条街的摊位都在沧溟蜃楼眼皮底下。”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'happy',
        text: '“想从姐姐这里套出真正值钱的线索，总得先交个投名状。去前面坊市随便淘一件你用得上的丹药或礼物，让姐姐瞧瞧你挑货的眼光——买完回来，我告诉你一个能救太素一命的急讯。”',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“谢姑娘，咱俩合伙搞个修仙界直播带货，保准日进万块灵石！”',
        replyBeats: [
          {
            speakerId: 'xie_fuguang',
            mood: 'surprised',
            text: '谢扶光摇扇的动作骤然一顿，凤眸瞬间迸发出商人见到金山般的璀璨精光：“‘直播带货’？你是说用留影玉简同时向九州十万修士叫卖法宝丹药，再搞什么‘限时秒杀、三二一上链接’？！”',
          },
          {
            speakerId: 'xie_fuguang',
            mood: 'happy',
            text: '她笑得花枝乱颤，用骨扇轻轻点着你的肩头：“好家伙，你这颗脑袋瓜待在太素观星阁打坐真是暴殄天物！赶紧去坊市买件东西让我验验货，回头姐姐在蜃楼珍宝阁设宴，咱们把这‘带货大计’细细盘一盘！”',
          },
        ],
        relationBonus: 8,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“这满街万盏花灯加起来，都不及谢姑娘眼底一分星光。”',
        replyBeats: [
          {
            speakerId: 'xie_fuguang',
            mood: 'shy',
            text: '向来游刃有余、把无数江湖豪杰耍得团团转的谢大掌柜，竟被你这句直球撩得微微怔了半秒。她迅速抬起玉骨扇掩住半张明艳的脸，只露出一双笑意盈盈的凤眸：“哟，年纪不大，嘴倒像是刚在糖葫芦锅里蘸过蜜似的。”',
          },
          {
            speakerId: 'xie_fuguang',
            mood: 'happy',
            text: '“不过先说好，哄姐姐开心归开心，坊市买东西可不给免单哦——顶多，等会儿姐姐私下给你打个八折内部价，快去挑吧！”',
          },
        ],
        relationBonus: 7,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '正经修仙',
        label: '“谢姑娘好眼力，我确实奉命探查风声，先去购置些急需丹药。”',
        replyBeats: [
          {
            speakerId: 'xie_fuguang',
            mood: 'neutral',
            text: '谢扶光优雅颔首，收起几分戏谑，眸光却不着痕迹地扫过街尾听潮茶寮的阴影：“坦荡不藏掖，倒确实是太素观星阁的门风。去吧，选完东西到廊下找我，留给太素观星阁的时间不多了。”',
          },
        ],
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '在「云崖夜市」点击【逛坊市砍价淘宝】购买任意 1 件物品',
    nextCtaLabel: '🛍️ 打开云崖坊市购买 1 件物品',
    targetScene: 'mirage_market',
    highlightAction: 'open_shop',
    checkCompleted: (s) => Boolean(s.worldFlags.q3_bought_item),
    turnInScene: 'mirage_market',
    turnInBeats: [
      {
        speakerId: 'jiu_niang',
        speakerLabel: '听潮茶寮 · 急报传书',
        mood: 'neutral',
        hidePortrait: true,
        text: '你刚把淘来的丹药法物收入纳戒，转身回到廊下，便看见一名身穿暗红绸衫、腰挂算盘的精明美妇——听潮茶寮掌柜九娘，正神色匆匆地将一枚火漆密筒塞进谢扶光手里，低声耳语了两句便隐入人群。',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'worried',
        text: '谢扶光拆开密筒扫了一眼，脸上的妩媚笑意瞬间收敛殆尽，纤眉紧锁。她拉着你退到无人廊柱后，压低声音：“坏消息，你追查的那些携带妖气的商贩根本只是幌子！他们真正的目的，是把太素暗哨的注意力全吸引到云崖夜市来。”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'angry',
        text: '“九娘刚收到的东荒急报——就在半刻钟前，一群双目赤红、被诡异星煞激狂的【云崖星煞妖狼】突然冲出外域，在【九霄外域 · 云崖荒坡】截住了太素观星阁的运粮灵车！”',
      },
      {
        speakerId: 'xie_fuguang',
        speakerLabel: '你的反应',
        mood: 'neutral',
        hidePortrait: true,
        text: '你心头一凛：“调虎离山！沈师姐还在山顶守星盘，运粮队岂不是危险了？”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'happy',
        text: '谢扶光轻轻拍了拍你的手背，重新露出笃定的笑：“放心，沈砚秋收到烽火已经带着陆寒舟和剑坪弟子第一时间御剑赶去【云崖荒坡】了，姜知微也背着药箱跟了过去。不过那些妖狼身上缠着古怪煞气，单靠常规剑阵未必好压制。”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'neutral',
        text: '“你怀里那块奇怪玉简和你的炼丹手艺都透着邪门的好用。快打开世界舆图，御剑飞去【九霄外域 · 云崖荒坡】支援她们——到了荒坡，就能拉上红颜组队开打！”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'shy',
        text: '见你转身欲走，她轻摇骨扇冲你眨了眨眼：“小心些，小道友。要是全须全尾地凯旋回来，姐姐在听潮茶寮给你留一壶上好碧螺灵茶。”',
      },
    ],
    rewards: {
      cultivation: 40,
      spiritStones: 60,
      relationBonus: { xie_fuguang: 8, murong_fei: 4 },
      flag: 'q3_done',
    },
  },
  {
    index: 3,
    act: 1,
    actTitle: '第一幕 · 社畜魂穿修仙界',
    title: '荒坡截狼：御剑出宗刷新手妖兽',
    introScene: 'wild_cliff_slope',
    introBeats: [
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '九霄外域 · 云崖荒坡',
        mood: 'worried',
        hidePortrait: true,
        text: '御剑飞出太素护山大阵，东荒荒坡上的狂风瞬间夹杂着浓烈的血腥与焦糊煞气扑面而来！残破的运粮灵车翻倒在乱石间，两头体长丈余、皮毛泛着诡异青紫电光的【云崖星煞妖狼】正伏低身躯，发出震慑心神的低沉嘶吼。',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'neutral',
        text: '霜雪剑光如练划破昏暗天幕，沈砚秋横剑挡在灵车前，月白剑袍在狂风中猎猎翻飞。见你御剑落定，她微微侧首，冷冽眸中掠过一丝意外与赞赏：“谢扶光的眼线倒是比宗门还快。你能及时赶来，很好。”',
      },
      {
        speakerId: 'lu_hanzhou',
        mood: 'angry',
        text: '站在左翼护阵的内门剑坪天骄陆寒舟却重重冷哼一声，长剑斜指地面，毫不掩饰眼中的傲气与敌意：“沈师姐，区区一个刚入门三天的炼气外门菜鸟，跑来外域荒坡凑什么热闹？一会儿被狼王一爪子吓瘫在地上，还得咱们分心去捞他！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'angry',
        text: '躲在灵车后替受伤车夫包扎的姜知微立刻探出头护短：“陆师兄你别乱说！师弟刚才在百草悬圃一手炼出三纹上品凝气丹，厉害着呢！”',
      },
      {
        speakerId: 'lu_hanzhou',
        mood: 'surprised',
        text: '陆寒舟明显噎了一下，脸色一阵青一阵白，梗着脖子嘴硬道：“炼丹是炼丹，真刀真枪杀妖兽是另一回事！有本事，今天就在荒坡上露两手看看！”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'happy',
        text: '沈砚秋并未理会陆寒舟的挤兑，只清冽地望向你：“这些妖狼受星煞侵蚀，皮糙肉厚且速度极快，需讲究队形配合——以普攻积攒星火，再合力释放奥义破防。点击【迎战云崖星煞妖狼】，选上我和知微助战，让陆师兄亲眼看看你的实战本事！”',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“师姐你在前面打核心输出，我在后面喊 666 顺便精准补刀！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'happy',
            text: '沈砚秋清冷的唇角在狂风中忍不住微微扬起一丝弧度：“……站我身后倒也无妨，只要别真被妖狼咬着衣角哭鼻子就行。”',
          },
          {
            speakerId: 'lu_hanzhou',
            mood: 'angry',
            text: '陆寒舟气得眉毛直跳：“什么叫喊六六六？！剑修的脸都被你丢光了！”',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'neutral',
            text: '沈砚秋长剑一振，霜华绽放：“少废话，妖狼扑上来了——出阵！”',
          },
        ],
        relationBonus: 6,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“区区妖狼，看我与师姐联手一举荡平！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'neutral',
            text: '沈砚秋目光清冽赞许，手中霜剑嗡鸣应和：“好气魄！守住阵脚，留意星火流转，随我破敌！”',
          },
          {
            speakerId: 'lu_hanzhou',
            mood: 'neutral',
            text: '一旁的陆寒舟难得收起几分轻视，沉声道：“算你有几分胆色！左翼交给我，别拖后腿！”',
          },
        ],
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“为了在师姐面前帅一把，今天这头狼王我必亲自拿下！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'shy',
            text: '沈砚秋轻哼一声，耳尖微热，握剑的身形却不动声色地向前横移了半寸，稳稳替你挡去迎面而来的罡风：“……少贫嘴。战场凶险，莫要为了逞强受了伤。”',
          },
          {
            speakerId: 'jiang_zhiwei',
            mood: 'happy',
            text: '后排的姜知微举起灵杖笑嘻嘻喊道：“放心冲吧师弟，我在后面给你拉条回血，绝对让你帅到底！”',
          },
        ],
        relationBonus: 7,
        alignmentKey: 'romantic',
      },
    ],
    objectiveSummary: '前往「九霄外域 · 云崖荒坡」击败【云崖星煞妖狼】',
    nextCtaLabel: '⚔️ 迎战【云崖星煞妖狼】',
    targetScene: 'wild_cliff_slope',
    highlightAction: 'fight_wild_boss',
    targetEncounterId: 'cliff_wolf',
    checkCompleted: (s) => Boolean(s.worldFlags.defeated_cliff_wolf),
    turnInScene: 'taisu_terrace',
    turnInBeats: [
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '战后搜检 · 引煞铜铃',
        mood: 'worried',
        hidePortrait: true,
        text: '一番激战后，两头狂暴的星煞妖狼终于哀嚎倒地，化作漫天青烟消散。陆寒舟收剑入鞘，深深看了你一眼，嘴上虽没夸奖，眼神里的轻蔑却已散去大半。你走到狼王倒地处，脚尖忽然踢到了一样冰冷的金属物件。',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'surprised',
        text: '你俯身拾起——竟是一枚巴掌大、通体焦黑、铃身刻满扭曲幽蓝咒纹的古怪铜铃！沈砚秋接过铜铃只看了一眼，脸色便骤然沉了下来：“这不是野生妖兽能凝聚的东西……这是失传已久的邪道法器【引煞铜铃】，专门用来人为激怒外域妖兽、驱使它们冲击正道山门！”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'angry',
        text: '“先是太素星盘无故躁动，紧接着夜市出现妖气商贩调虎离山，荒坡又出现戴着引煞铜铃的妖狼……”她指节微微发白，“有人正在暗中试探我们太素观星阁的护山大阵，而且对宗门动向了如指掌！”',
      },
      {
        speakerId: 'yun_qingluo',
        speakerLabel: '太素星台 · 月下占星者',
        mood: 'neutral',
        hidePortrait: true,
        text: '你们带着铜铃火速返回太素星台。夜色已深，星台白玉栏杆旁却静静立着一道陌生的纤细倩影。她身着月银淡紫素纱，怀中捧着一尊缓慢旋转的古朴青铜星仪，周身笼罩着一层清冷空灵、宛若月光落水般的静谧气质。',
      },
      {
        speakerId: 'yun_qingluo',
        mood: 'happy',
        text: '听见脚步声，少女缓缓回眸，双瞳澄澈如洗，语气温柔得仿佛能抚平一切战后疲惫：“方才东荒荒坡妖狼伏诛的那一刻，我怀里的幽微星仪竟破天荒地亮起了七彩星纹。久仰，幽微斋司命圣女，云清洛。”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'neutral',
        text: '沈砚秋拱手还礼：“原来是北境幽微斋的清洛圣女大驾光临。我已命人将引煞铜铃送呈阁主太素真人查验。圣女此番连夜造访，可是观出了星潮的变数？”',
      },
      {
        speakerId: 'yun_qingluo',
        mood: 'worried',
        text: '云清洛轻轻叹了口气，素手拂过青铜星仪上剧烈颤动的指针，神色透出一丝深深的忧虑：“九霄百年星潮正在被人强行提前。照我幽微斋原本的推演，十二旬之后，星渊裂隙必将彻底崩塌，四宗皆在死劫之中——”',
      },
      {
        speakerId: 'yun_qingluo',
        mood: 'surprised',
        text: '话锋一转，她那双仿佛能看透宿命的眸子静静落在你身上，泛起一丝不可思议的微光：“唯独今夜，星盘上突然多出了一颗完全不在天道命簿之内的‘天外异星’。这位道友……你的命格是一片空白，正是打破百年死卦的唯一变数。”',
      },
      {
        speakerId: 'yun_qingluo',
        mood: 'happy',
        text: '“不过，引煞铜铃背后的暗流才刚刚浮出水面，炼气初期的修为在这场风暴里还是太容易吃亏了。我观你气海已经蓄满大半，离破关仅差临门一脚。”',
      },
      {
        speakerId: 'yun_qingluo',
        mood: 'happy',
        text: '她温柔一笑，指了指太素星台中央灵气最浓郁的蒲团：“快再打坐吐纳一次，或者服下刚才缴获的星露凝气丹，趁今晚星辉最盛，点击顶部发光的【突破】晋升「炼气中期」吧！我与晚星姑娘替你护法。”',
      },
    ],
    rewards: {
      cultivation: 60,
      spiritStones: 85,
      itemId: 'ningqi_pill',
      relationBonus: { shen_yanqiu: 8, yun_qingluo: 8, lu_hanzhou: 4 },
      flag: 'q4_done',
    },
  },

  // ==================== 第二幕：破境撩妹两不误 ====================
  {
    index: 4,
    act: 2,
    actTitle: '第二幕 · 破境撩妹两不误',
    title: '凝气破境：修仙界的第一次升职加薪',
    cutsceneId: 'breakthrough_tribulation',
    introScene: 'taisu_terrace',
    introBeats: [
      {
        speakerId: 'yun_qingluo',
        mood: 'happy',
        text: '深夜的太素星台星河倒挂，灵雾如潮水般在白玉地砖上流淌。云清洛轻步走到阵眼蒲团旁，素手轻拨怀中青铜星仪，七道温润的银紫星光顿时落入四周地面，替你勾勒出一座安神稳气的护法星阵：“在太素星台【观星挂机打坐】，或是打开【红颜·纳戒】服下一颗星露凝气丹，待气海修为蓄满 100%，便可引动星辉一键突破至「炼气中期」。”',
      },
      {
        speakerId: 'su_wanxing',
        mood: 'happy',
        text: '“等等！怎么能用这么原始的单线程打坐法呢！”还没等你盘腿坐下，苏晚星已经拖着两块刻满密密麻麻电路般符文的青铜阵板气喘吁吁地跑了过来，单手把它们精准卡进星台凹槽！',
      },
      {
        speakerId: 'su_wanxing',
        mood: 'happy',
        text: '她推了推鼻梁上的单片灵镜，镜片反射出疯狂滚动的灵力数据流，满脸理工学霸的骄傲：“我趁刚才那半个时辰，顺手给星台东侧聚灵阵打了个‘双核并发加速补丁’！既能帮你加快灵气吞吐，又能顺便采集一下你腰间那块折叠屏原型机在破境时的空间共振日志——放心，我做过压测，绝对不会蓝屏爆炸的！”',
      },
      {
        speakerId: 'yun_qingluo',
        mood: 'surprised',
        text: '云清洛看着青铜阵板上滋滋冒出的几缕淡蓝小火花，温柔的脸上罕见露出一丝犹豫：“晚星姑娘……你这阵板刚才是不是冒了一缕青烟？”',
      },
      {
        speakerId: 'su_wanxing',
        mood: 'shy',
        text: '“咳、那是正常的散热蒸汽！散热！”苏晚星飞快拿脚把一缕焦糊味踩灭，信誓旦旦拍胸脯，“相信科学阵法，绝对稳如老狗！”',
      },
      {
        speakerId: 'yun_qingluo',
        speakerLabel: '你的内心 OS',
        mood: 'worried',
        hidePortrait: true,
        text: '你盘腿坐在冒着淡蓝电弧的蒲团正中，抬头看了看星台上空莫名聚拢过来的一小团紫黑色雷云，又看了看旁边举着青铜算盘疯狂记数据的苏晚星，心里默默祈祷：哥们这只是个小小的炼气初期升中期啊，可千万别一不小心把天道服务器给干宕机了……',
      },
      {
        speakerId: 'yun_qingluo',
        mood: 'happy',
        text: '云清洛似是看穿了你的紧张，轻轻走近半步，将一缕温凉澄澈的星辉渡入你眉心：“不必忧虑。无论天象如何变幻，我在你左侧护持心神，晚星姑娘在右侧稳住灵压——你只管安心破关。”',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“懂了，这就是修仙界试用期转正定级！我马上卷到炼气中期！”',
        replyBeats: [
          {
            speakerId: 'yun_qingluo',
            mood: 'happy',
            text: '云清洛掩唇轻笑，清冷的眉眼如春水化冰：“‘试用期转正’……你的用词总是这样奇特又贴切，连我手里的青铜星仪都跟着欢快地转个不停呢。”',
          },
          {
            speakerId: 'su_wanxing',
            mood: 'happy',
            text: '苏晚星立刻掏出玉笔疯狂速记：“妙啊！炼气初期=实习生，炼气中期=P5转正，元婴=部门总监，化神=合伙人！这职级体系比宗门旧称清楚多了！快开始打坐，我要看你升职加薪！”',
          },
        ],
        relationBonus: 6,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“为了早点配得上和清洛仙子一起看星星，今天必须突破！”',
        replyBeats: [
          {
            speakerId: 'yun_qingluo',
            mood: 'shy',
            text: '银紫星辉映在云清洛微垂的眼睫上，她纤薄的耳尖悄悄染上一抹动人的淡粉，声音轻得像拂过水镜的微风：“……胡说。观星本就不论修为高低，只要是你，随时都可以来幽微斋陪我看星河。”',
          },
          {
            speakerId: 'su_wanxing',
            mood: 'surprised',
            text: '旁边的苏晚星扶了扶单片灵镜，一脸严肃地盯着监测盘：“咦？奇怪，清洛圣女的心率波形怎么突然飙升了 40%？是不是我聚灵阵功率开太大了？”云清洛顿时羞得别过脸去，连声催你快些闭目突破。',
          },
        ],
        relationBonus: 8,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '正经修仙',
        label: '“多谢清洛仙子与苏师姐护法，我这就静心打坐冲击炼气中期！”',
        replyBeats: [
          {
            speakerId: 'yun_qingluo',
            mood: 'neutral',
            text: '云清洛温柔颔首，双掌结印悬于星仪之上：“心无杂念，引星入脉。去吧，今夜星轨必为你而开。”',
          },
          {
            speakerId: 'su_wanxing',
            mood: 'happy',
            text: '苏晚星比了个手势：“阵法监控全绿，随时可以一键破境！”',
          },
        ],
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '攒满修为并点击顶部【点击突破】晋升至「炼气中期」',
    nextCtaLabel: '✨ 在太素星台【观星挂机打坐】冲刺突破',
    targetScene: 'taisu_terrace',
    highlightAction: 'meditate',
    checkCompleted: (s) => s.player.realmIndex > 0 || s.player.realmStage >= 1,
    turnInScene: 'snow_sword_peak',
    turnInBeats: [
      {
        speakerId: 'taisu_zhenren',
        speakerLabel: '星台异象 · 紫雷破关（触发视频 CG）',
        mood: 'surprised',
        hidePortrait: true,
        text: '随着气海轰然贯通，一道璀璨夺目的星辉光柱冲天而起，撕裂太素山顶的夜雾！半空中那团紫云劈下三道细碎却威压惊人的紫霄星雷——然而就在雷光临顶的刹那，你腰间的折叠屏玉简竟自动展开，化作一道星辰避雷光幕，将狂暴雷霆温顺地转化成精纯灵气灌入你体内！你稳稳踏入「炼气中期」，全身经脉焕然一新！',
      },
      {
        speakerId: 'taisu_zhenren',
        mood: 'neutral',
        text: '太素大殿最高处的飞檐之上，一袭暗金星袍、仙风道骨的阁主太素真人负手远望，深邃的目光久久停留在那道渐渐消散的星柱上，低声自语：“百年来头一遭，太素星盘竟主动替一名炼气期外门弟子分担雷劫余威……顾长风，盯紧萧沉那边的动静，至于这个小家伙，多护着些。”',
      },
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '次日清晨 · 剑雪峰',
        mood: 'happy',
        hidePortrait: true,
        text: '破境次日清晨，你神清气爽地登上剑雪峰向沈砚秋复命。万仞绝壁上白雪皑皑，沈砚秋刚收完一套听雪剑法，见你气息浑厚了不少，素来清冷的眼底罕见掠过一丝柔和笑意。',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'happy',
        text: '“才入山门几日便引动星辉破境，还顺带让晚星把聚灵阵优化了三成。”她递给你一朵晶莹剔透的【寒雪灵莲】，“看来你平日嘴上天天喊着摸鱼躺平，背地里倒没少下苦功。拿着，稳固根基用。”',
      },
      {
        speakerId: 'pei_shuying',
        speakerLabel: '红衣飒爽 · 不速之客',
        mood: 'happy',
        hidePortrait: true,
        text: '“哈哈哈！好一个藏拙的小子，连高冷得像块万年寒冰的沈代执剑都夸起人来了！”话音未落，一道炽烈如火的红衣身影踏着一柄门板似的玄铁重剑凌空跃上剑台，稳稳落地时震起一片纷飞雪沫！',
      },
      {
        speakerId: 'pei_shuying',
        mood: 'happy',
        text: '来人扎着利落高马尾，眉目明艳英气，浑身透着快意江湖的烈酒与炉火气息。她大步流星走过来，极其豪爽地一巴掌拍在你肩膀上，差点把刚突破的你直接拍进雪堆里：“西南烬火锻庭，裴疏影！听说你昨晚在星台闹出不小动静，连我家老头子给太素的百年星铁旧契都被震得发烫！”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'neutral',
        text: '沈砚秋微微蹙眉，伸手将你往旁边拉了半步避开她那股虎劲：“裴姑娘，星铁旧契之事阁主自有定夺。他刚破境稳固修为，莫拿你锻庭那套砸铁的力道拍人。”',
      },
      {
        speakerId: 'pei_shuying',
        mood: 'happy',
        text: '裴疏影哈哈一笑，抱着重剑朝你挑了挑眉：“哎呀别这么护犊子嘛沈大剑仙！我就是提醒提醒这位新晋卷王——修仙界讲究财侣法地，光埋头打坐有什么意思？身边这么多绝色红颜，不去培养培养默契羁绊，回头真遇上生死大战谁替你挡刀？”',
      },
      {
        speakerId: 'pei_shuying',
        mood: 'happy',
        text: '她下巴朝山门各殿一扬：“挑一位你最合眼缘的红颜，去互动唠嗑或者送件投其所好的宝贝，把好感度刷到 **30**，才算真正踏进这九霄红尘！”',
      },
    ],
    rewards: {
      cultivation: 45,
      spiritStones: 95,
      itemId: 'frost_lotus',
      relationBonus: { yun_qingluo: 6, shen_yanqiu: 6, su_wanxing: 5 },
      flag: 'q5_done',
    },
  },
  {
    index: 5,
    act: 2,
    actTitle: '第二幕 · 破境撩妹两不误',
    title: '红颜结缘：攻略第一位红颜知己',
    introScene: 'snow_sword_peak',
    introBeats: [
      {
        speakerId: 'pei_shuying',
        mood: 'happy',
        text: '裴疏影翻身坐到剑台边的青石上，晃荡着长靴，从腰间解下酒葫芦灌了一大口烈酒，冲你挤眉弄眼：“怎么样，我来太素观星阁这几天，早把你们这儿的风云人物摸透了！”',
      },
      {
        speakerId: 'pei_shuying',
        mood: 'neutral',
        text: '她煞有介事地掰着指头替你如数家珍：“沈砚秋外冷内软，嘴上严厉其实最护短；姜知微暖心软萌，整天守着药园研究新茶；谢扶光精明妩媚，心里藏着一本九霄算盘；云清洛清冷温柔，仿佛不食人间烟火；苏晚星天天宅在器阁修阵法，给杯热茶就能跟你聊通宵；还有云崖夜市那位偷偷买糖葫芦的魔宫大小姐——当然，最爽快不玩虚的还是本小姐！”',
      },
      {
        speakerId: 'pei_shuying',
        mood: 'happy',
        text: '“点下方的场景互动，或者打开【红颜·纳戒】送件她们最爱的礼物，只要让任意一位女主好感度达到 **30**，不光能解锁她的专属风姿换装，战斗时配合起来威力还能翻倍！”',
      },
      {
        speakerId: 'pei_shuying',
        speakerLabel: '细节暗线',
        mood: 'worried',
        hidePortrait: true,
        text: '说笑间，裴疏影的目光不经意扫过自己手中那柄玄铁重剑，剑脊处原本应该赤红发亮的锻庭炉纹此刻却略显黯淡。她极快地掩去眼底一闪而过的焦灼，又恢复了那副大大咧咧的模样。',
      },
    ],
    introChoices: [
      {
        styleTag: '嘴甜撩人',
        label: '“疏影师姐这么飒，要不我就先从攻略你开始？”',
        replyBeats: [
          {
            speakerId: 'pei_shuying',
            mood: 'shy',
            text: '豪爽如火的锻庭大小姐猝不及防被灌了一口直球，呛得差点把酒喷出来，耳根“唰”地红成一片晚霞！她手忙脚乱擦了擦嘴角，举起酒葫芦虚虚指着你：“咳咳……你小子嘴上没个把门的啊！敢当面调戏本小姐？”',
          },
          {
            speakerId: 'pei_shuying',
            mood: 'happy',
            text: '不过短短两息，她便大大方方地咧嘴笑开，眼中闪着欣赏的光：“行啊，算你有眼光！只要你以后剑法别输给我、喝酒别输给我哥裴烈，本小姐随时欢迎你来烬火锻庭串门！”',
          },
        ],
        relationBonus: 8,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '现代整活',
        label: '“小孩子才做选择，作为穿越者我当然是全都要交好！”',
        replyBeats: [
          {
            speakerId: 'pei_shuying',
            mood: 'surprised',
            text: '裴疏影翻了个极其好看的白眼，抱起双臂上下打量你，语气满是幸灾乐祸：“好家伙，野心比九霄星海还大！你也不看看沈砚秋的冰剑、谢扶光的毒扇和本小姐的重剑哪一样是好惹的？”',
          },
          {
            speakerId: 'pei_shuying',
            mood: 'happy',
            text: '“不过我就喜欢看热闹——小心哪天你在太素星台撞上修罗场翻车，本小姐一定搬把椅子啃着瓜子在旁边围观，绝对不捞你！”',
          },
        ],
        relationBonus: 6,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“红尘炼心亦是大道，我这就去与心仪之人增进情谊！”',
        replyBeats: [
          {
            speakerId: 'pei_shuying',
            mood: 'neutral',
            text: '裴疏影赞许地点点头，顺手抛给你一卷古剑拓片：“痛快！修仙若真修成了无情木头，活一万年也没意思。去吧，投其所好最管用！”',
          },
        ],
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '通过场景互动或赠礼，使任意一位女主好感度达到 30 以上',
    nextCtaLabel: '💖 立即互动或赠礼提升红颜好感至 30',
    targetScene: 'snow_sword_peak',
    highlightAction: 'date_chat',
    checkCompleted: (s) =>
      ([
        'shen_yanqiu',
        'jiang_zhiwei',
        'xie_fuguang',
        'pei_shuying',
        'yun_qingluo',
        'murong_fei',
        'su_wanxing',
      ] as CharacterId[]).some((id) => (s.characters[id]?.relation ?? 0) >= 30),
    turnInScene: 'herb_garden',
    turnInBeats: [
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '深夜警变 · 药园冲天青焰',
        mood: 'worried',
        hidePortrait: true,
        text: '你刚与红颜情谊升温、心情大好，夜幕刚垂下不久，东侧悬崖的【百草悬圃】方向骤然爆出一声凄厉狐啸！紧接着，一道诡异刺眼的赤青色妖火冲天而起，把半边夜空映得妖异通红，连远在星台都能闻到灵草被灼烧的焦糊味！',
      },
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '赶赴百草悬圃',
        mood: 'worried',
        hidePortrait: true,
        text: '你心头一紧，立刻御剑全速冲向百草悬圃。只见原本宁静优雅的白玉花田一片狼藉，几处药棚被狂暴妖风掀翻，守药的藏经阁白芷师姐正忙着施展水幕扑灭残火。',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'worried',
        text: '花田中央，姜知微半跪在碎裂的玉坛旁，杏黄罗裙沾满焦灰，捂着剧烈起伏的胸口剧烈咳嗽起来，脸色白得像一张纸。见你冲过来，她强撑着扶住你的手臂站起身，眼眶通红却强忍着没让眼泪掉下来：“师弟……大事不好啦！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'angry',
        text: '“方才一只修为足有百年的【九尾赤狐妖】趁着护山大阵灵气波动闯进了药园！它不抢成品丹药，偏偏直奔我最深处的秘室，抢走了那个装着【凝星草种】的【星髓玉盒】，往九霄外域的【迷雾竹林】逃了！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'worried',
        text: '你扶稳她微微发抖的肩膀，敏锐地发现她腕间那道枯枝般的暗青裂纹此刻竟蔓延了一寸，灵气正在剧烈紊乱！你脱口而出：“知微，你的灵脉在反噬——那个星髓玉盒对你是不是性命攸关？！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'surprised',
        text: '姜知微浑身一颤，没想到自己的秘密被你一眼看穿。她咬紧下唇，终于不再强装轻松，声音带着哽咽：“那盒里的凝星草种我整整培育了三年，不仅是救百草悬圃的命，更是我用来压制先天灵脉残缺的最后指望……绝不能落进妖修手里！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '你的决断',
        mood: 'neutral',
        hidePortrait: true,
        text: '你反手握紧她冰凉的手，把一颗护心丹塞进她掌心，目光笃定：“别怕，不就是一只偷东西的臭狐狸嘛！你先服丹稳住灵脉，我这就带队杀进【迷雾竹林】，连盒带狐狸毛一块儿给你抢回来！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'shy',
        text: '姜知微吸了吸鼻子，眼底的慌乱瞬间被满满的安心取代，重重点头：“嗯！我也跟你一起去——我在后排给你加血拉条，绝不拖你后腿！”',
      },
    ],
    rewards: {
      cultivation: 60,
      spiritStones: 100,
      itemId: 'sword_rubbing',
      relationBonus: { pei_shuying: 6 },
      flag: 'q6_done',
    },
  },
  {
    index: 6,
    act: 2,
    actTitle: '第二幕 · 破境撩妹两不误',
    title: '九尾魅影：九条尾巴得用多少洗发水？',
    introScene: 'wild_bamboo_forest',
    introBeats: [
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '九霄外域 · 迷雾竹林',
        mood: 'worried',
        hidePortrait: true,
        text: '顺着空气中残留的赤焰妖气与星露草香，你们一路御剑杀入幽深阴森的【迷雾竹林】。高耸入云的墨竹林间飘荡着淡紫色瘴雾，四周虫鸣死寂，唯有前方古石坛上燃着几簇飘忽不定的鬼火。',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'angry',
        text: '“在那儿！我的星髓玉盒！”姜知微一眼望见石坛顶端的身影。只见一头体态优雅却杀气腾腾的百年【九尾赤狐妖】正懒洋洋地伏在青石上，爪下稳稳按着那只散发蓝光的玉盒，身后九条蓬松巨大的赤红狐尾在竹雾中傲然摇曳。',
      },
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '九尾赤狐妖的嘲讽',
        mood: 'worried',
        hidePortrait: true,
        text: '九尾赤狐缓缓睁开一双狭长的金红妖瞳，口吐人言，声音尖锐而充满不屑：“啧，太素观星阁是没人了吗？竟派两个毛都没长齐的小娃娃追进本座的迷雾竹林。乖乖滚回去，免得本座的赤炎烧焦了你们的嫩皮！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '你的神吐槽',
        mood: 'surprised',
        hidePortrait: true,
        text: '剑拔弩张之际，你却眯起眼睛，像极了专业造型师审视客户一般，死死盯着它那九条沾满竹叶灰尘、尾梢还被自家妖火烤得焦黄分叉的大尾巴，脱口而出：“不是，哥们我憋不住了问一句——你这九条大尾巴平时洗一次头，得用掉半瓶海飞丝吧？毛鳞片受损这么严重还不涂护发精油，打起架来静电都要把自己劈成爆炸头了！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '全场死寂三秒',
        mood: 'happy',
        hidePortrait: true,
        text: '迷雾竹林陷入了诡异的三秒绝对死寂。连飘落的竹叶都仿佛凝固在半空。',
      },
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '大妖血压拉满',
        mood: 'surprised',
        hidePortrait: true,
        text: '下一刻，九尾赤狐那张一向端着高冷魅惑架子的狐狸脸彻底崩塌，九条大尾巴“轰”地集体炸成九根鸡毛掸子，尖啸声震落漫天竹叶：“放肆！！无耻凡人！！本座修炼三百年最引以为傲的九尾赤焰仙毛，轮得到你这乡巴佬指指点点？！今日不把你烤成串，本座就不姓胡！！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'happy',
        text: '姜知微在旁边死死捂住嘴，憋笑憋得双肩直抖，原本紧张害怕的情绪瞬间烟消云散：“噗……师弟你也太损了，一句话直接把百年大妖的道心干碎了！它现在气急败坏全是破绽，趁现在夺回玉盒！”',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“别气别气，乖乖交出玉盒，我送你一瓶百草悬圃特制护发灵露！”',
        replyBeats: [
          {
            speakerId: 'jiang_zhiwei',
            mood: 'happy',
            text: '九尾赤狐居然真的犹豫了半息，下意识回头偷瞄了一眼自己分叉的尾梢，随即恼羞成怒地喷出一口赤炎：“休想拿花言巧语动摇本座！拿命来！”',
          },
          {
            speakerId: 'jiang_zhiwei',
            mood: 'happy',
            text: '姜知微举起灵杖，漫天凝星花瓣飞舞：“哈哈哈它真的心动了！师弟快上，我在后排给你拉条加血，咱们一起教训这只炸毛大狐狸！”',
          },
        ],
        relationBonus: 7,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“知微站我后面，这大狐狸毛色不错，打完顺两根毛给你做暖手筒！”',
        replyBeats: [
          {
            speakerId: 'jiang_zhiwei',
            mood: 'shy',
            text: '姜知微耳根一热，又羞又笑地轻轻推了你一下：“哪有拿百年大妖的尾巴毛做暖手筒的呀！万一它天天半夜来找我索赔怎么办……不过，谢谢师弟护着我，你自己千万小心它的赤炎群攻！”',
          },
          {
            speakerId: 'jiang_zhiwei',
            mood: 'happy',
            text: '“有我在后排盯着你的气血，放心大胆地往前冲吧！”',
          },
        ],
        relationBonus: 8,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '正经修仙',
        branchTag: 'Tony老师BE',
        endingId: 'be_fox_hairdresser',
        label: '“不打了！狐兄不如坐下，我给你九条尾巴做个全套烫染水疗护理！”',
        replyBeats: [
          {
            speakerId: 'jiang_zhiwei',
            mood: 'surprised',
            text: '你干脆收起法宝，现场掏出小木梳和一瓶灵泉水，口若悬河地输出了整整十分钟“角蛋白深度修护、无硅油顺滑洗护与法式空气大波浪造型”。',
          },
          {
            speakerId: 'jiang_zhiwei',
            mood: 'surprised',
            text: '万万没想到，极其爱美的九尾赤狐听得两眼放光、当场停火！它一爪子把你稳稳扛上肩头，留下“这小子本座带回青丘签百年御用美发师卖身契了，玉盒还你们！”的豪言壮语，一溜烟消失在竹林深处！',
          },
          {
            speakerId: 'jiang_zhiwei',
            mood: 'worried',
            text: '姜知微抱着失而复得的星髓玉盒在原地风中凌乱：“师、师弟！！你回来啊，怎么真去当妖界托尼老师了呀！！”（触发 **BE #04**，可随时回溯重选！）',
          },
        ],
        relationBonus: 2,
        alignmentKey: 'cunning',
      },
    ],
    objectiveSummary: '前往「九霄外域 · 迷雾竹林」击败【九尾赤狐妖】',
    nextCtaLabel: '⚔️ 讨伐【九尾赤狐妖】',
    targetScene: 'wild_bamboo_forest',
    highlightAction: 'fight_wild_boss',
    targetEncounterId: 'bamboo_fox_demon',
    checkCompleted: (s) => Boolean(s.worldFlags.subdued_nine_tail_fox),
    turnInScene: 'mirage_market',
    turnInBeats: [
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '竹林凯旋 · 意外发现',
        mood: 'happy',
        hidePortrait: true,
        text: '随着最后一记合击星火落下，九尾赤狐被烧得焦头烂额，惨叫着夹起九条炸毛尾巴遁入深山迷雾。你一个箭步接住半空坠落的【星髓玉盒】，仔细检查完里面完好无损的凝星草种，笑着递回给姜知微。',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'happy',
        text: '姜知微把玉盒紧紧抱在怀里，眼眶微润，笑得比漫山星花还要明媚：“太好啦，一颗种子都没少！师弟，这次真的多亏有你……等等！”她纤细的手指在玉盒底部轻轻一顿，脸色突然变了。',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'surprised',
        text: '她从玉盒底部的暗扣夹层里，抽出了半张沾着妖火焦痕的紫色信笺：“这不是我的东西！方才那只九尾狐在逃跑时，像是故意顺手把这半张密信塞进夹层里——它偷我的玉盒，根本是受了人类修士的雇佣！”',
      },
      {
        speakerId: 'xie_fuguang',
        speakerLabel: '连夜下山 · 鉴识火漆',
        mood: 'surprised',
        hidePortrait: true,
        text: '事关重大，你们连夜下山来到【云崖夜市】，将这半张紫色密信交给了最精通江湖暗线的谢扶光。灯火下，谢扶光刚看清信笺一角那枚暗紫色水纹火漆印，一向慵懒含笑的凤眸骤然结冰！',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'angry',
        text: '“啪！”玉骨折扇被她重重一合，素来游刃有余的雾隐楼少主，此刻指节竟透出几分森寒：“这枚水纹暗印……是沧溟蜃楼内部只有大长老一脉才用得起的【蜃海密漆】！普通散修连见都没资格见。”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'worried',
        text: '她将密信凑近烛火一烤，几行隐形小字渐渐浮现——“夺太素药园凝星种，断星盘续灵之源；待三日后观星大典，画皮入席，里应外合。”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'angry',
        text: '谢扶光冷笑一声，眼中燃起凌厉锋芒：“好啊，真是好算盘！我早就怀疑大长老首徒萧沉这半年频频往云崖暗巷跑，原来他不仅暗中勾结外域妖兽、发放引煞铜铃，还想趁三日后的太素星灯夜宴一举引爆星盘！”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'worried',
        text: '她望向夜色深处，声音极轻却带着一丝不易察觉的决绝：“……而且大长老一直在逼我回本宗履行与萧沉的婚约，若太素星盘一毁，下一个被拿去献祭【蜃海星仪】的，恐怕就是我。”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'neutral',
        text: '谢扶光迅速收敛情绪，转头直视你的眼睛，重新扬起那抹自信凌厉的笑：“小道友，这回咱们彻底拴在同一条船上了。单凭这半张残信还扳不倒狡猾的萧沉——走，今晚跟我潜进【云崖夜市】暗巷，去听潮茶寮把他的底细和完整账本统统挖出来！”',
      },
    ],
    rewards: {
      cultivation: 80,
      spiritStones: 120,
      itemId: 'mirage_jade',
      relationBonus: { jiang_zhiwei: 10, xie_fuguang: 6 },
      flag: 'q7_done',
    },
  },

  // ==================== 第三幕：剧本杀抓内鬼与盛装夜宴 ====================
  {
    index: 7,
    act: 3,
    actTitle: '第三幕 · 剧本杀抓内鬼与盛装夜宴',
    title: '夜市追赃：修仙界剧本杀开局',
    introScene: 'mirage_market',
    introBeats: [
      {
        speakerId: 'xie_fuguang',
        speakerLabel: '云崖夜市 · 暗巷深处',
        mood: 'neutral',
        hidePortrait: true,
        text: '三更刚过，云崖夜市主街的喧嚣渐渐退潮，唯有挂着幽红灯笼的暗巷和临崖而建的【听潮茶寮】依旧暗流涌动。几个眼神阴鸷的黑衣修士靠在巷口柱旁，腰间隐约露出黑帆劫修的暗纹。',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'worried',
        text: '谢扶光与你隐在二楼雕花回廊的阴影里，轻摇骨扇压低嗓音：“下面那批眼线都是沧溟暗市的老油条，嘴巴比烬火锻庭的玄铁还硬。萧沉这人极度多疑，但凡我们动手强闯，不到三息他们就会捏碎传音符销毁账本，到时候死无对证。”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'neutral',
        text: '她偏过头看你，凤眸在昏暗灯火下闪着狡黠的光：“小道友，平日里你总爱出些奇招。今夜这局‘既要套出实话、又不能打草惊蛇’的死棋，你可有什么妙策？”',
      },
      {
        speakerId: 'xie_fuguang',
        speakerLabel: '你的剧本杀之魂觉醒',
        mood: 'happy',
        hidePortrait: true,
        text: '你瞬间两眼放光，拍着胸脯压低声音笑道：“哟，这不是专业对口了嘛！我在老家周末玩过一百多局硬核剧本杀，外加常年给甲方写融资路演 PPT——对付这帮唯利是图的黑市眼线，硬审没用，得靠画大饼！”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'surprised',
        text: '“画……大饼？”谢扶光微微一怔，“你是说，烤一炉灵麦大饼去贿赂他们？”',
      },
      {
        speakerId: 'xie_fuguang',
        speakerLabel: '你的完整作战计划',
        mood: 'happy',
        hidePortrait: true,
        text: '你差点笑出声，连忙解释：“意思是我换件最阔气的锦袍，假装刚在东荒挖出一条百亿灵石灵脉的‘异界风投大老板’，大摇大摆走进听潮茶寮找他们谈‘星潮大宗军火采购’！只要我把利润吹得足够离谱，再假装质疑他们后台不够硬，他们为了炫耀实力抢单，肯定自己把萧沉和内鬼底细全抖出来！”',
      },
      {
        speakerId: 'murong_fei',
        speakerLabel: '屋檐上的不速之客',
        mood: 'happy',
        hidePortrait: true,
        text: '“啧，你这正道小道士满肚子坏水，比我们魔宫长老还会坑人。”话音未落，头顶廊檐轻飘飘落下一道玄黑暗红倩影！慕容绯叼着一根刚啃完的糖葫芦签子，指尖一弹，一枚散发着炽热魔威的赤金令牌精准落进你掌心！',
      },
      {
        speakerId: 'murong_fei',
        mood: 'angry',
        text: '谢扶光瞬间眯起凤眸戒备：“绯月少宫主，你偷听多久了？”慕容绯却懒洋洋地抱起双臂，眼尾朱砂泪痣在红灯笼下格外明艳：“别紧张，谢大掌柜。沧溟蜃楼那个姓萧的伪君子，前几天还暗中勾结我魔宫二长老想阴本宫一把呢——敌人的敌人就是临时盟友。”',
      },
      {
        speakerId: 'murong_fei',
        mood: 'happy',
        text: '她扬了扬下巴指着你手里的绯月令牌：“拿这块令牌去撑场子，黑市那帮见钱眼开的杂碎一看见绯月金令，绝对深信你是手握百亿灵石的大金主！要是你嘴炮翻车被打出来，本宫就在巷口勉强替你收个尸。”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'happy',
        text: '谢扶光看清局势，优雅一笑合上骨扇：“连绯月少宫主都亲自出借招牌了，这出大戏不演简直可惜。我在茶寮对窗喝茶替你压阵，去吧大老板——把黑市的底裤都给我套出来！”',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“看我用‘百亿灵石风投大饼’把黑市眼线忽悠得底裤都不剩！”',
        replyBeats: [
          {
            speakerId: 'xie_fuguang',
            mood: 'happy',
            text: '谢扶光笑得直捂嘴，骨扇轻敲你额角：“就凭你这张能把死人说活、把百年九尾狐说去烫头做护理的嘴，九娘手下那帮眼线不吐实话都难。”',
          },
          {
            speakerId: 'murong_fei',
            mood: 'happy',
            text: '慕容绯嗤笑一声，却难掩好奇地探出半个身子：“行啊，本宫今晚就蹲屋顶免费看场大戏！演砸了我可要笑话你一年的！”',
          },
          {
            speakerId: 'xie_fuguang',
            mood: 'neutral',
            text: '“去吧，记住见机行事，别真露了太素剑诀的底细。”',
          },
        ],
        relationBonus: 8,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“抓完内鬼，谢老板是不是得请我去醉仙楼吃顿大的？”',
        replyBeats: [
          {
            speakerId: 'xie_fuguang',
            mood: 'shy',
            text: '谢扶光凤眸含笑，趁着夜色凑近半步，温热的吐息带着淡淡沉水香：“小财神胃口倒是不小。行啊——你要真帮姐姐把萧沉的暗桩连根拔起，别说醉仙楼，姐姐在珍宝阁私厨亲自温酒下厨犒劳你，如何？”',
          },
          {
            speakerId: 'murong_fei',
            mood: 'angry',
            text: '旁边屋檐上的慕容绯立刻不爽地“啧”了一声，丢下一颗山楂核差点砸中你头顶：“喂！办正事呢少在这儿眉来眼去！等抓完萧沉，本宫的魔宫全羊宴比醉仙楼香十倍！”',
          },
        ],
        relationBonus: 8,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '正经修仙',
        label: '“事不宜迟，我这就潜入暗巷搜集确凿证据。”',
        replyBeats: [
          {
            speakerId: 'xie_fuguang',
            mood: 'neutral',
            text: '谢扶光神色一敛，郑重点头：“记住，一旦套出账本或大典暗号，立刻捏亮你那块折叠玉简发传音，我和慕容少宫主随时封锁巷口接应。”',
          },
          {
            speakerId: 'murong_fei',
            mood: 'neutral',
            text: '“放心，有本宫盯着，暗巷里一只苍蝇都飞不出去。”',
          },
        ],
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '在「云崖夜市」点击【话术说服套情报】查明真相',
    nextCtaLabel: '🕵️ 立即在云崖夜市【话术说服套情报】',
    targetScene: 'mirage_market',
    highlightAction: 'investigate_market',
    checkCompleted: (s) => Boolean(s.worldFlags.q8_intel_found),
    turnInScene: 'taisu_terrace',
    turnInBeats: [
      {
        speakerId: 'jiu_niang',
        speakerLabel: '听潮茶寮 · 降维话术大捷',
        mood: 'happy',
        hidePortrait: true,
        text: '一番堪称修仙界商战教科书的极限心理博弈后，你不仅把黑市头目绕进了“三年对赌协议 + 原始股分红”的迷魂阵，让对方为了证明后台过硬亲口承认了幕后金主，还顺势拿捏住听潮茶寮掌柜九娘重利讲信用的脾气，用合理筹码从她手里买下了那本加盖密印的《沧溟暗市交易铁证账本》！',
      },
      {
        speakerId: 'xie_fuguang',
        speakerLabel: '真相彻底实锤',
        mood: 'angry',
        hidePortrait: true,
        text: '账本与口供交叉印证，所有迷雾彻底散开——幕后黑手正是沧溟蜃楼大长老首徒萧沉！他不仅勾结黑帆劫修、派发引煞铜铃驱动荒坡妖狼与九尾赤狐，更重金买通了一名擅长易容的【画皮妖修】，伪装成观礼宾客混入了明日的太素观星大典！',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'worried',
        text: '“萧沉的计划毒辣至极，”回山路上谢扶光声音冰冷，“他打算趁明日【星灯夜宴】太素星盘全功率开启时，让画皮内鬼在阵眼引爆蚀星雷符，强行瘫痪太素护山大阵，同时借乱将我掳回沧溟献祭给蜃海星仪！”',
      },
      {
        speakerId: 'yun_qingluo',
        speakerLabel: '连夜急返 · 太素星台',
        mood: 'surprised',
        hidePortrait: true,
        text: '你们马不停蹄赶回太素观星阁，将铁证账本火速密呈阁主太素真人。次日傍晚，【太素星台】已然万灯璀璨、流光溢彩。为了不打草惊蛇、将萧沉及其爪牙一网打尽，太素真人拍板决定：星灯夜宴照常举行，请君入瓮！',
      },
      {
        speakerId: 'yun_qingluo',
        mood: 'happy',
        text: '刚踏上星台玉阶，便见云清洛一袭月银流光盛装迎了上来，平日清冷出尘的圣女此刻宛如九天星河化形，轻声笑道：“我已按你的传音，悄悄将星台外围的周天星阵反转了三度——只要画皮妖修一踏入阵眼，便插翅难飞。”',
      },
      {
        speakerId: 'su_wanxing',
        mood: 'happy',
        text: '话音刚落，黄金星盘底座下“哧溜”钻出灰头土脸却两眼放光的苏晚星！她拍了拍手上的灵灰，得意洋洋地举起一块青铜控制板：“我也通宵按你的思路，给太素星盘核心装好了【天机防火墙 v1.0】！”',
      },
      {
        speakerId: 'su_wanxing',
        mood: 'happy',
        text: '“只要那个画皮内鬼敢在宴会上激活引爆符，防火墙就会毫秒级拦截恶意指令，直接弹窗把他锁死在原地当全宗展览品！太素真人还夸我这叫‘后发制人、玄妙非常’呢！”',
      },
      {
        speakerId: 'gu_changfeng',
        mood: 'neutral',
        text: '顾长风长老穿着崭新的礼袍走过，悄声冲你挤了挤眼：“陆寒舟和剑坪精锐已经埋伏在东西两阁，裴疏影姑娘也在演武场方向压阵。今晚咱们里应外合，演一出好戏！”',
      },
      {
        speakerId: 'yun_qingluo',
        mood: 'shy',
        text: '云清洛微微侧身让出星台正中，眼底闪着温柔的笑意：“去吧，砚秋姐姐早已换好盛装在星灯下等你多时了——她今晚可是难得打扮得如此动人呢。”',
      },
    ],
    rewards: {
      cultivation: 95,
      spiritStones: 140,
      itemId: 'ningxing_dew',
      relationBonus: { xie_fuguang: 10, yun_qingluo: 6, murong_fei: 6 },
      flag: 'q8_done',
    },
  },
  {
    index: 8,
    act: 3,
    actTitle: '第三幕 · 剧本杀抓内鬼与盛装夜宴',
    title: '星灯夜宴：盛装赴宴稳住全场',
    introScene: 'taisu_terrace',
    introBeats: [
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '太素星台 · 万灯盛夜',
        mood: 'shy',
        hidePortrait: true,
        text: '夜幕垂落，三千盏星辉天灯同时从太素山巅缓缓升空，与头顶浩瀚银河连成一片璀璨光海。四宗使者、长老名宿齐聚白玉星台，丝竹仙乐悠扬，琼浆灵茶飘香，盛大得令人屏息。',
      },
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '惊艳全场的盛装',
        mood: 'shy',
        hidePortrait: true,
        text: '你在灯火最亮处停下了脚步，呼吸微微一滞——一向素白剑袍束发、清冷孤傲的沈砚秋，今晚竟罕见地换上了一袭鎏金雪纱大典礼服！长发半挽，霜玉步摇随着夜风轻晃，褪去了平日几分凌厉剑气，平添了说不出的绝代风华。',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'shy',
        text: '察觉到你的目光直勾勾落在自己身上半天没挪开，沈砚秋轻咳一声，白皙脸颊飞起两朵淡红，微微别过头去掩饰不自然：“……看什么。百年观星大典规制如此，阁主命各脉首席皆须着盛装出席，我才换的这身繁琐衣裙。”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'neutral',
        text: '她悄悄将手按在宽大衣袖下暗藏的听雪短剑上，压低声音切入正题：“沧溟蜃楼的萧沉方才已经大摇大摆入席了，身边还跟着两名气息极其古怪的随从——八成就是你查出来的画皮妖修。”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'happy',
        text: '不远处端着灵茶托盘路过的姜知微也换上了鹅黄织金仙裙，冲你悄悄比了个加油的手势，低声笑道：“师弟，沈师姐为了挑这根步摇，刚才在屋里照了半个时辰镜子呢——哎呀沈师姐别瞪我，我这就去给客人们斟茶啦！”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'shy',
        text: '沈砚秋耳尖红得几乎滴血，嗔怪地瞪了溜走的小师妹一眼，重新看向你时，眼底却满是并肩作战的信任：“大典吉时已到。点击【出席星台盛会】，随我入席稳住全场，等萧沉自己往天机防火墙里钻！”',
      },
    ],
    introChoices: [
      {
        styleTag: '嘴甜撩人',
        label: '“师姐今天这身礼服杀伤力太强，我的血条直接见底了！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'shy',
            text: '沈砚秋原本因大战在即而微微紧绷的肩线瞬间松弛下来。她别过脸掩唇轻笑，眸中星灯流转：“……整天满嘴什么‘血条’、‘画质’的奇怪词。不过……谢谢你。”',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'shy',
            text: '她往前迈出半步，极轻却清晰地留下一句：“等今晚平息风波、解决了萧沉，若是你喜欢……我日后在剑雪峰，再单独穿给你看。”',
          },
        ],
        relationBonus: 10,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '现代整活',
        label: '“这排面堪比仙界跨年晚会，今晚抓内鬼我必拿下全场 MVP！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'happy',
            text: '沈砚秋无奈地轻轻摇头，清冷眉眼间却漾开宠溺的笑意：“虽听不懂什么是‘艾姆维皮’，但既然你这么有把握，今晚的阵眼策应与拆穿萧沉的重任，便全都托付给你了。”',
          },
          {
            speakerId: 'su_wanxing',
            mood: 'happy',
            text: '角落里抱着算盘的苏晚星竖起大拇指：“放心，防火墙已经就绪，今晚咱们稳拿最佳技术支持奖！”',
          },
        ],
        relationBonus: 6,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“定不负宗门所托，护太素星台周全！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'neutral',
            text: '沈砚秋神色肃然颔首，长袖轻拂，与你并肩迈上白玉高台：“好。星灯已起，四宗齐聚，请入席！”',
          },
        ],
        relationBonus: 6,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '在「太素星台」点击【出席星台盛会】完成夜宴大典',
    nextCtaLabel: '🏮 立即【出席星台盛会】',
    targetScene: 'taisu_terrace',
    highlightAction: 'banquet_oath',
    checkCompleted: (s) => Boolean(s.worldFlags.q9_banquet_done),
    turnInScene: 'taisu_terrace',
    turnInBeats: [
      {
        speakerId: 'xiao_chen',
        speakerLabel: '夜宴高潮 · 笑里藏刀',
        mood: 'happy',
        hidePortrait: true,
        text: '星灯夜宴酒过三巡，太素星盘缓缓升起至最高处，万道星辉洒向全场。就在此时，一身华服、风度翩翩的沧溟首徒萧沉举杯起身，假意祝贺太素观星阁，袖中手指却猛地捏碎了一枚幽蓝传讯玉片！',
      },
      {
        speakerId: 'xiao_chen',
        speakerLabel: '画皮现形 · 雷符引爆',
        mood: 'angry',
        hidePortrait: true,
        text: '“动手！”伴随着一声阴冷暴喝，潜伏在阵眼旁的两名随从瞬间撕下人皮，化作青面獠牙的画皮妖修，同时将两枚狂暴的【蚀星雷符】狠狠拍向黄金星盘！全场宾客顿时大惊失色！',
      },
      {
        speakerId: 'su_wanxing',
        mood: 'happy',
        text: '“哈哈哈！等的就是你们这一步！天机防火墙——拦截启动！！”苏晚星在控制阵盘上狠狠一拍！刹那间，太素星盘表面弹出一层密密麻麻的金色符文网格，竟像反光镜般将两道蚀星雷符的爆裂能量原路反弹回去，当场把两名画皮妖修电得焦黑翻白眼、动弹不得！',
      },
      {
        speakerId: 'taisu_zhenren',
        mood: 'angry',
        text: '“大胆萧沉！”太素真人衣袖一挥，恐怖的化神威压如山倾覆，拂尘甩出直接封住星台四方，“你勾结黑帆劫修、发放引煞铜铃、买通画皮妖修破坏观星大典——九娘的暗市铁证账本此刻就在本座案头，你还有何狡辩？！”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'happy',
        text: '谢扶光缓步走出人群，玉骨折扇一展，笑得明艳而锋利：“萧师兄，大长老教你的算盘，今夜好像打崩了呢。沧溟蜃楼的脸，可全被你丢尽了。”',
      },
      {
        speakerId: 'xiao_chen',
        mood: 'angry',
        text: '萧沉脸色瞬间惨白如死灰，随即扭曲成歇斯底里的怨毒狂笑：“哈哈哈哈！好一个太素观星阁！好一个不知从哪儿冒出来的异界杂碎！你们真以为抓了两只画皮杂鱼就赢了吗？！”',
      },
      {
        speakerId: 'xiao_chen',
        mood: 'angry',
        text: '只见他不顾经脉逆行，猛地一口精血喷在怀中一枚暗红血符上，周身爆出浓烈黑雾强行撞破空间遁走，临走前留下震彻云崖的恶毒嘶吼：“九霄星潮本就压不住了！我早已派人撕裂了东荒【寒潭秘境】的上古封印——等着被破封而出的【玄冥黑蛟】把太素山门夷为平地吧！！”',
      },
      {
        speakerId: 'pei_shuying',
        speakerLabel: '天地震动 · 紫雷冲霄',
        mood: 'angry',
        hidePortrait: true,
        text: '话音刚落，东方天际骤然乌云压顶，一声足以撕裂耳膜的恐怖蛟吟伴随着漫天紫雷轰然炸响！整座太素山巅的白玉星灯都在剧烈摇晃！',
      },
      {
        speakerId: 'pei_shuying',
        mood: 'angry',
        text: '红衣如火的裴疏影“锵”一声拔出玄铁重剑，大步跨到星台边缘，战意瞬间拉满：“好个卑鄙无耻的狗贼！竟敢放出镇压百年的【玄冥黑蛟】祸害九州！太素真人，星台残局您老坐镇，斩蛟这活儿交给我们年轻人！”',
      },
      {
        speakerId: 'pei_shuying',
        mood: 'happy',
        text: '她回头冲你豪迈一笑，重剑遥指东方雷海：“正巧我哥裴烈和陆寒舟已经在寒潭外围拦着了！快打开世界舆图，拉上红颜跟我御剑飞去【九霄外域 · 寒潭秘境】——今夜就把这条放雷的大泥鳅炖了，顺便挖它妖晶重燃我烬火锻庭的百年星炉！”',
      },
    ],
    rewards: {
      cultivation: 130,
      spiritStones: 180,
      itemId: 'ningxing_dew',
      relationBonus: { shen_yanqiu: 8, pei_shuying: 8, su_wanxing: 6 },
      flag: 'q9_done',
    },
  },
  {
    index: 9,
    act: 3,
    actTitle: '第三幕 · 剧本杀抓内鬼与盛装夜宴',
    title: '镇海斩蛟：雷电大黑蛟的降维打击',
    introScene: 'wild_cold_abyss',
    introBeats: [
      {
        speakerId: 'pei_shuying',
        speakerLabel: '九霄外域 · 寒潭秘境',
        mood: 'worried',
        hidePortrait: true,
        text: '御剑穿透重重雷云，下方寒潭秘境已然化作一片冰与电的末日修罗场！千年玄冰轰然碎裂，一条体长超过百丈、通体覆盖漆黑玄鳞、周身缠绕狂暴紫电的【玄冥黑蛟】正仰天长啸，掀起数十丈高的冰寒巨浪！',
      },
      {
        speakerId: 'pei_lie',
        mood: 'angry',
        text: '冰崖左侧，身形魁梧如铁塔的烬火锻庭少庭主裴烈正挥舞一柄赤焰破山锤硬抗黑蛟尾扫，见你们赶来立刻大吼：“疏影！你们可算来了！这畜生皮厚得像万年玄铁，还会到处乱劈雷电，老子胡子都快被电卷了！”',
      },
      {
        speakerId: 'lu_hanzhou',
        mood: 'neutral',
        text: '右侧冰峰上，陆寒舟一袭青袍已被雷风撕破几道口子，却依然脊梁笔直、长剑霜寒。见你稳稳落地，这位素来眼高于顶的剑坪天骄难得收起了所有嘲讽，沉声道：“黑蛟每隔两回合便会蓄力释放【玄冥雷瀑】，必须集火破它的护甲。我替你们守住退路，主攻交给你和沈师姐！”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'neutral',
        text: '沈砚秋已然换回利落的白衣剑袍，霜雪长剑出鞘三寸，与你并肩立于冰崖最前：“它的逆鳞在七寸雷纹处，须以速度拉条抢占先手。”',
      },
      {
        speakerId: 'pei_shuying',
        speakerLabel: '你的战前嘴炮拉仇恨',
        mood: 'happy',
        hidePortrait: true,
        text: '眼看黑蛟张开血盆大口正要凝聚第一道灭世紫雷，你忽然深吸一口气，双手拢在嘴边朝半空大喊一声：“喂——上面那条长得像放大版鳗鱼的大黑泥鳅！问个正经事儿，你这身紫电支不支持 120W 超级快充啊？我怀里折叠屏玉简只剩 3% 电量了，借个接口充会儿电呗！”',
      },
      {
        speakerId: 'pei_shuying',
        speakerLabel: '精准破防',
        mood: 'happy',
        hidePortrait: true,
        text: '玄冥黑蛟虽然压根听不懂什么叫“120W 超级快充”，但修炼五百年的它清清楚楚听懂了“放大版鳗鱼”和“大黑泥鳅”！尊贵的蛟龙当场气得两根蛟须笔直倒竖，原本蓄力到一半的群体雷法硬生生被打断，怒吼着一头俯冲下来直扑你面门！',
      },
      {
        speakerId: 'pei_shuying',
        mood: 'happy',
        text: '裴疏影笑得眼泪都快出来了，玄铁重剑燃起熊熊烈焰：“哈哈哈！你这嘲讽功力比我哥在锻庭骂铁匠还离谱！黑蛟阵脚乱了，姐妹们全员上阵，给它来一场降维打击！”',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“姐妹们开 2 倍速集火，打完回去吃全蛟火锅！”',
        replyBeats: [
          {
            speakerId: 'pei_shuying',
            mood: 'happy',
            text: '裴疏影朗声大笑，重剑横扫荡开冰雾：“哈哈哈！全蛟火锅配烬火烈酒，听着就香得流口水！今晚回山我亲自架炉掌勺，管够！”',
          },
          {
            speakerId: 'pei_lie',
            mood: 'happy',
            text: '远处的裴烈大吼一声举锤助威：“好小子，这顿火锅算老子一份！上啊！”',
          },
        ],
        relationBonus: 7,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“有疏影和各位仙子在身边，区区黑蛟连热身都算不上！”',
        replyBeats: [
          {
            speakerId: 'pei_shuying',
            mood: 'shy',
            text: '裴疏影耳根一热，嘴角却完全压不住地往上扬，重剑直指黑蛟逆鳞：“少在战场嘴贫，打完这架可不许赖账不陪我喝酒！看剑！”',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'neutral',
            text: '身旁的沈砚秋轻瞥了你一眼，霜剑光芒大盛：“少分心，接住我这一招听雪剑幕！”',
          },
        ],
        relationBonus: 7,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '正经修仙',
        label: '“阵型散开，留好星火放大招破它雷甲！”',
        replyBeats: [
          {
            speakerId: 'pei_shuying',
            mood: 'neutral',
            text: '裴疏影收起玩闹神色，眼中满是敬佩：“临危不乱，指挥有度，颇有大将之风！”',
          },
          {
            speakerId: 'lu_hanzhou',
            mood: 'happy',
            text: '陆寒舟也沉声应和：“好战术！左翼雷浪交给我挡，你们全力破甲！”',
          },
        ],
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '前往「九霄外域 · 寒潭秘境」击败【玄冥黑蛟】',
    nextCtaLabel: '⚔️ 斩杀【玄冥黑蛟】',
    targetScene: 'wild_cold_abyss',
    highlightAction: 'fight_wild_boss',
    targetEncounterId: 'abyss_flood_dragon',
    checkCompleted: (s) => Boolean(s.worldFlags.slain_abyss_flood_dragon),
    turnInScene: 'snow_sword_peak',
    turnInBeats: [
      {
        speakerId: 'pei_lie',
        speakerLabel: '寒潭大捷 · 玄冥蛟晶',
        mood: 'happy',
        hidePortrait: true,
        text: '历经惊心动魄的鏖战，随着沈砚秋的太素裂星斩与裴疏影的烬火焚城决交错落下，长达百丈的玄冥黑蛟终于发出震天哀鸣，轰然跌落冰潭！漫天紫雷散尽，一枚拳头大小、蕴含澎湃纯阳雷火的【玄冥蛟晶】浮出水面，稳稳落入裴疏影掌心。',
      },
      {
        speakerId: 'pei_shuying',
        mood: 'happy',
        text: '裴疏影紧紧握住温热滚烫的玄冥蛟晶，眼眶微红却笑得无比灿烂：“有了这枚蛟晶配太素星辉，我烬火锻庭熄灭多年的百年星炉，终于能彻底重燃了！这份情，我裴疏影记一辈子！”',
      },
      {
        speakerId: 'pei_lie',
        mood: 'happy',
        text: '裴烈收起破山锤大步走来，豪迈地拍了拍你的后背，这次居然收着三分力道没把你拍飞：“好小子！以前老子还觉得你配不上我妹，今日一看，有胆色、有脑子、护短还讲义气——以后在九霄浮洲，你就是我裴烈的过命兄弟！谁敢动你，我拿大锤砸烂他山门！”',
      },
      {
        speakerId: 'lu_hanzhou',
        mood: 'happy',
        text: '一旁的陆寒舟收剑入鞘，郑重其事地朝你抱拳深深一礼，一向冷傲的脸上竟露出坦荡笑意：“初见时我陆寒舟狗眼看人低，以为你只是靠嘴皮子混日子的外门新人。今日寒潭并肩死战，我输得心服口服。往后太素观星阁，我愿唯你与沈师姐马首是瞻！”',
      },
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '风云突变 · 太古龙吟',
        mood: 'worried',
        hidePortrait: true,
        text: '然而众人的欢呼尚未落地，寒潭底部消散的黑蛟残魂骤然发出一声直贯九霄的凄厉长鸣！刹那间，整片东荒苍穹剧烈震颤，仿佛有什么沉睡了万载岁月的太古巨物，在云海最深处的【九霄星渊】缓缓睁开了眼睛！',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'worried',
        text: '一股远比玄冥黑蛟恐怖十倍的浩瀚龙威滚滚压下，连众人手中的佩剑都在不安地嗡鸣。沈砚秋仰望天际那道若隐若现的金色裂隙，脸色凝重到了极点：“坏了……黑蛟临死前的哀鸣，加上十二旬星潮大潮日将至，彻底惊醒了沉睡在星渊裂隙的终极古兽——【太古星渊苍龙】！”',
      },
      {
        speakerId: 'yun_qingluo',
        speakerLabel: '星仪传讯',
        mood: 'worried',
        hidePortrait: true,
        text: '你怀里的折叠屏玉简猛地弹出云清洛与苏晚星的紧急联合传音：“明日午时，便是百年星潮彻底爆发之时！太古苍龙一旦冲出星渊，九霄浮洲百座仙山都会坠入星海……明日，便是决定整个修仙界命运的最终决战！”',
      },
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '当夜 · 剑雪峰飞雪',
        mood: 'neutral',
        hidePortrait: true,
        text: '回到宗门，已是深夜。大战将临，太素观星阁灯火彻夜未熄。你独自登上剑雪峰吹风静心，却发现古剑台边早已立着一道熟悉的素白身影。雪花无声飘落，在月光下美得像一场不愿醒来的梦。',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'shy',
        text: '沈砚秋听见脚步声缓缓转身，将一缕被风吹乱的青丝别至耳后。素来克制内敛的她，今夜望向你的目光却温柔得几乎要溢出来：“从云崖初见到寒潭斩蛟，你一路都在替大家遮风挡雨。明日一战生死难料，太古苍龙之威无人敢言必胜……”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'shy',
        text: '她递给你一枚缀着冰晶的【听雪剑穗】，声音极轻，却字字敲在你心坎上：“大战前夜……去【剑雪峰】古剑台，与你心中最牵挂、羁绊最深的那个人，许下山海道侣誓约吧。这一世红尘，莫留遗憾。”',
      },
    ],
    rewards: {
      cultivation: 160,
      spiritStones: 220,
      itemId: 'snow_tassel',
      relationBonus: { pei_shuying: 10, shen_yanqiu: 8, lu_hanzhou: 8, pei_lie: 8 },
      flag: 'q10_done',
    },
  },

  // ==================== 第四幕：山海同契与终局屠龙 ====================
  {
    index: 10,
    act: 4,
    actTitle: '第四幕 · 山海同契与终局屠龙',
    title: '山海同契：决战前夜的终极告白',
    cutsceneId: 'dao_oath_snow',
    introScene: 'snow_sword_peak',
    introBeats: [
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '剑雪峰 · 决战前夜',
        mood: 'neutral',
        hidePortrait: true,
        text: '万仞飞雪无声飘落剑雪峰，清辉月色如银纱般温柔洒在千年古剑台上。远处太素星台的轮廓在云海中若隐若现，十二旬星潮倒计时已然走到尽头，暴风雨前的最后一夜，竟静谧得仿佛能听见雪花落在肩头的微响。',
      },
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '你的内心回望',
        mood: 'neutral',
        hidePortrait: true,
        text: '你低头看了看手中那块早已不再只剩 12% 电量的折叠屏玉简。恍惚间，那个在凌晨三点写字楼里改 PPT 改到猝死的社畜仿佛已是上辈子的事。从初登星台被剑指鼻尖，到药园试丹、夜市砍价、荒坡截狼、剧本杀擒鬼、寒潭斩蛟……这一路走来，你早就不再是一个冷眼旁观的过客，而是真正把心留在了这片九霄红尘。',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'shy',
        text: '雪影摇曳间，心仪之人静静立在古剑台边缘。她回眸望向你时，眼底倒映着漫天银河与你的身影，平日里所有的防备、骄傲、隐忍或玩笑，都在这一刻化作了最纯粹的温柔。',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'shy',
        text: '“明日午时便是星渊终战。太古苍龙之力深不可测，谁也不敢断言明日之后，九霄是否还是今日的模样。”她轻声开口，声音在风雪里显得格外清晰，“修仙界讲究道侣同心、山海为证——结契之后，不仅神魂相系、战力倍增，更是此生绝不放手的誓言。”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'happy',
        text: '“点击【许下山海道侣誓约】，与你此生羁绊最深的红颜正式结为道侣，解锁终极结契礼服与同心合击之力吧！”',
      },
    ],
    introChoices: [
      {
        styleTag: '嘴甜撩人',
        label: '“穿越到这个世界最赚的事，不是修仙，而是遇见了你。”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'shy',
            text: '她眸光剧烈一颤，向来镇定自若的指尖微微发抖。她上前一步，在漫天飞雪中主动轻轻握住你微凉的手掌，十指紧扣。',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'shy',
            text: '“……你总是这样，轻飘飘一句话，就能把人心里筑了十年的高墙全撞塌。”她仰起头，眼角泛起晶莹星光，声音轻却无比坚定，“那明日之战，无论太古苍龙有多强、星渊有多险，我都与你寸步不离——生同衾，战同阵。”',
          },
        ],
        relationBonus: 15,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '现代整活',
        label: '“签完这份‘无限期道侣合同’，咱俩以后可就不兴跳槽了啊！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'happy',
            text: '紧绷凝重的战前气氛瞬间被你一句话逗得破功！她忍不住破涕为笑，伸出纤指轻轻点了一下你的额头：“都要和太古真龙拼命了，你脑子里怎么还装着那些奇奇怪怪的‘合同’与‘跳槽’？”',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'shy',
            text: '她笑着把你的手按在自己心口，眸光灼灼：“好。这份无限期道侣契约，我签一辈子——绝不跳槽，也绝不反悔。”',
          },
        ],
        relationBonus: 12,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“山海为证，星轨为媒，此生道途与卿共赴！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'happy',
            text: '她神色郑重而虔诚，双指并拢引动漫天星雪，与你掌心的太素星印遥相呼应，一道璀璨的双星契纹在两人足下缓缓绽放！',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'shy',
            text: '“山海为证，星轨为媒。此生漫漫长生路，生死相托，绝不负君！”',
          },
        ],
        relationBonus: 12,
        alignmentKey: 'righteous',
      },
    ],
    customOathBeatsByChar: {
      shen_yanqiu: [
        {
          speakerId: 'shen_yanqiu',
          mood: 'worried',
          text: '“百年前师尊为了镇压地底的【裂星剑魄】道消身陨，临终前教我剑修当斩情绝欲、独守寒坪，方能护住太素安宁。这十年来，我一直以为自己活成了一柄没有温度的剑。”',
        },
        {
          speakerId: 'shen_yanqiu',
          mood: 'shy',
          text: '“直到那个凌晨，你拿着一块古怪玉简闯进太素星台，敢跟我讨加班费、敢在暴雨夜替我分担剑煞、敢在雪峰上给我画圆滚滚的防寒衣裳……我才明白，手里握着剑、心里护着你，才是我的大道。”',
        },
        {
          speakerId: 'shen_yanqiu',
          mood: 'happy',
          text: '“雪落剑心，灯火长明。明日星渊之战，我的背后交给你，你的剑锋由我来护！”',
        },
      ],
      jiang_zhiwei: [
        {
          speakerId: 'jiang_zhiwei',
          mood: 'worried',
          text: '“其实以前我每天在百草悬圃笑嘻嘻地种花焙茶，心里却一直偷偷藏着害怕——我怕残缺的灵脉撑不到星花开满悬崖的那天，怕某天一觉睡去，就再也见不到大家了。”',
        },
        {
          speakerId: 'jiang_zhiwei',
          mood: 'shy',
          text: '“可是你来了呀！你教我用 92 度手冲控火炼丹，陪我杀进迷雾竹林抢回凝星草种，还用科学温室替我治好了灵脉……现在我忽然变得好贪心，不想只看一个春天，我想和你一起看一千个、一万个春天！”',
        },
        {
          speakerId: 'jiang_zhiwei',
          mood: 'happy',
          text: '“拉钩盖章！打完明天那条大龙，我们就回百草悬圃开全九霄最甜的灵茶铺，谁都不许反悔哦！”',
        },
      ],
      xie_fuguang: [
        {
          speakerId: 'xie_fuguang',
          mood: 'neutral',
          text: '“我生在沧溟蜃楼，从小见惯了利益交换、笑里藏刀。在大长老眼里，我是用来联姻和献祭星仪的棋子；在江湖人眼里，我是精明冷酷的雾隐楼少主。久而久之，连我自己都忘了真心是什么滋味。”',
        },
        {
          speakerId: 'xie_fuguang',
          mood: 'shy',
          text: '“唯独你这个满脑子‘直播带货’和‘VIP 会员制’的小道友，不仅帮我把萧沉和大长老的棋盘连桌一起掀翻，还从来没把我当过筹码。骨扇收起，算盘停拨——”',
        },
        {
          speakerId: 'xie_fuguang',
          mood: 'happy',
          text: '“小道友，姐姐这辈子做过最划算、也最孤注一掷的一笔买卖，就是把整颗心全都押在你身上。明日决战，咱们一起赢个满堂彩！”',
        },
      ],
      pei_shuying: [
        {
          speakerId: 'pei_shuying',
          mood: 'shy',
          text: '“咳、别这么一直盯着我看啊！平时拎着百斤重剑砍黑蛟老娘眼皮都不眨一下，怎么一到跟你结道侣契，心跳得跟锻庭风箱似的……”',
        },
        {
          speakerId: 'pei_shuying',
          mood: 'happy',
          text: '“说好了啊！以前我总觉得烬火锻庭的担子太重，只能靠逞强和烈酒硬扛；现在有你替我重燃了百年星炉，连我哥裴烈都拿你当亲兄弟。以后锻庭的炉火有你一半，这把刻了七彩发光阵纹的星铁重剑也归你一半！”',
        },
        {
          speakerId: 'pei_shuying',
          mood: 'happy',
          text: '“明日星渊，谁敢伤我道侣一根毫毛，老娘拿重剑劈碎它的龙鳞！”',
        },
      ],
      yun_qingluo: [
        {
          speakerId: 'yun_qingluo',
          mood: 'worried',
          text: '“幽微斋的古籍说，司命圣女注定要燃尽寿元、孤寂终老，以此换取窥探天机的资格。十八年来，我看着青铜星仪上冰冷既定的星轨，从未奢望过自己能拥有属于个人的明天。”',
        },
        {
          speakerId: 'yun_qingluo',
          mood: 'shy',
          text: '“直到卦象里闯进了你这颗毫无规律、完全不按天道剧本出牌的‘天外异星’。你不仅陪我在观星阁数星星、讲奇奇怪怪的星座与股市，还亲手替我撕碎了百年死卦。”',
        },
        {
          speakerId: 'yun_qingluo',
          mood: 'happy',
          text: '“牵紧我的手。从今往后，我不再问天命，只问你。明日纵然星海倾覆，我也陪你逆转乾坤！”',
        },
      ],
      murong_fei: [
        {
          speakerId: 'murong_fei',
          mood: 'angry',
          text: '“哼，别以为本少宫主答应跟你结契就是向正道低头了！全修仙界那帮迂腐老古董天天喊着正魔不两立，本宫偏要让他们睁大眼睛看清楚！”',
        },
        {
          speakerId: 'murong_fei',
          mood: 'shy',
          text: '“……喂，其实魔宫冷冰冰的，整天不是内斗就是暗杀，一点意思都没有。只有跟你一起逛云崖夜市、吃糖葫芦、看你一本正经胡说八道的时候，本宫才觉得活着真痛快。”',
        },
        {
          speakerId: 'murong_fei',
          mood: 'happy',
          text: '“听好了小道士！从今晚起，你是我慕容绯亲手盖过血月印章的人！明天那条太古大泥鳅敢动你一下，本宫把它的龙巢全烧成烤肉串！”',
        },
      ],
      su_wanxing: [
        {
          speakerId: 'su_wanxing',
          mood: 'shy',
          text: '“其实……三年前我在天机器阁熬夜造出那块【灵犀折叠屏原型机 0.1 版】时，在最底层的注释阵纹里偷偷写过一行谁也不知道的心愿：‘希望这世上能有一个人，听得懂我的代码和阵法’。”',
        },
        {
          speakerId: 'su_wanxing',
          mood: 'happy',
          text: '“我从来没想过，实验炸炉飞出去的原型机，居然真的跨越无尽星海，把你这么一个懂并发、懂架构、还会大半夜给我泡 65 度热灵茶的同频灵魂传送到了我面前！”',
        },
        {
          speakerId: 'su_wanxing',
          mood: 'shy',
          text: '“星盘底层我已经全部重构完毕，明日决战就算天道崩出红屏报错，我们俩一起把它 Debug 修好！……以后也要一起写一辈子代码哦！”',
        },
      ],
    },
    objectiveSummary: '在「剑雪峰」点击【许下山海道侣誓约】完成结契',
    nextCtaLabel: '💍 立即【许下山海道侣誓约】',
    targetScene: 'snow_sword_peak',
    highlightAction: 'banquet_oath',
    checkCompleted: (s) => Boolean(s.worldFlags.q11_oath_done),
    turnInScene: 'snow_sword_peak',
    turnInBeats: [
      {
        speakerId: 'yun_qingluo',
        speakerLabel: '山海契成 · 苍龙苏醒（触发视频 CG）',
        mood: 'surprised',
        hidePortrait: true,
        text: '山海道侣契成的刹那，一道纯净璀璨的金红双星光柱自剑雪峰冲天而起，驱散了半边夜幕的乌云！然而就在光柱触及九天云海的瞬间，东方天穹骤然发出一声仿佛宇宙初开般的震天巨响——万丈金光撕裂长空，云海倒卷成一座无边无际的星辰漩涡！',
      },
      {
        speakerId: 'yun_qingluo',
        speakerLabel: '太古龙威震九州',
        mood: 'worried',
        hidePortrait: true,
        text: '一条身长千丈、龙鳞如璀璨星河铸就、龙角缠绕雷霆星环的【太古星渊苍龙】缓缓从裂隙中探出巨首！仅仅是一声低沉龙吟，便震得六大势力护山大阵同时嗡鸣震颤，一道威严浩瀚的意念响彻整个九霄浮洲：“百年星潮已至，星盘残缺无主。凡尘异界来客，汝既敢篡改命轨，可敢亲赴【九霄星渊】接住本座万载龙息？！”',
      },
      {
        speakerId: 'yun_qingluo',
        mood: 'worried',
        text: '云清洛手中的青铜星仪急速旋转，发出清越急促的警鸣：“【太古星渊苍龙】彻底苏醒了！它正在吞噬整个九霄浮洲的灵脉星气——若不亲赴【九霄外域 · 九霄星渊】将其击败并重铸太素星盘，半个时辰内，九霄百座浮洲都会彻底崩碎！”',
      },
      {
        speakerId: 'taisu_zhenren',
        mood: 'neutral',
        text: '清风拂过，阁主太素真人御空而至，神色肃穆却带着前所未有的欣慰。他双手托起一枚流转着紫微星辉的古朴玉印，郑重交入你掌心：“这是太素观星阁传承千年的【太素星印】。本座与顾长风、白芷将坐镇星台稳住后方大阵，不让星煞波及山下百姓。”',
      },
      {
        speakerId: 'pei_lie',
        mood: 'happy',
        text: '紧接着，数道长虹接连落在剑雪峰！裴烈扛着赤焰重锤大笑：“我烬火锻庭和陆寒舟已经替你们把星渊外围的妖兽杂鱼清扫干净了！”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'happy',
        text: '谢扶光与慕容绯难得并肩而立，一紫一红风华绝代。谢扶光摇扇轻笑：“沧溟商盟的极品灵丹已全部分发到位，管够！”慕容绯则傲娇扬眉：“绯月魔宫的精锐也替你们守住了星渊退路——可别让本宫看笑话！”',
      },
      {
        speakerId: 'su_wanxing',
        mood: 'happy',
        text: '苏晚星把最后一块星辉电池卡进你的折叠屏玉简，电量指示灯瞬间飙红突破 999% 过载满格：“全宗灵网算力已全部接入你的玉简！星火回复拉满！”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'happy',
        text: '七位红颜齐齐向前一步，霜雪剑光、悬圃花雨、蜃海折扇、烬火重剑、幽微星仪、绯月魔焰与天机雷阵交相辉映！沈砚秋长剑斜指漫天金光，回眸看你，眼中星河万里：“万事俱备。走吧——去【九霄星渊】，把这条太古苍龙打服，还九霄一个清明！”',
      },
    ],
    rewards: {
      cultivation: 200,
      spiritStones: 300,
      itemId: 'ningxing_dew',
      relationBonus: {
        shen_yanqiu: 10,
        jiang_zhiwei: 10,
        xie_fuguang: 10,
        pei_shuying: 10,
        yun_qingluo: 10,
        murong_fei: 10,
        su_wanxing: 10,
      },
      flag: 'q11_done',
    },
  },
  {
    index: 11,
    act: 4,
    actTitle: '第四幕 · 山海同契与终局屠龙',
    title: '星渊屠龙：全村的希望，冲啊！',
    cutsceneId: 'star_dragon_awakening',
    introScene: 'wild_star_abyss',
    introBeats: [
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '九霄星渊 · 苍穹裂隙之巅',
        mood: 'worried',
        hidePortrait: true,
        text: '脚下是漂浮在无尽星海中的太古残碑，头顶是倒悬奔涌的亿万星河。千丈长的【太古星渊苍龙】盘旋在裂隙中央，每一片龙鳞都大如殿宇，金色竖瞳冷漠地俯瞰着渺小的众人，浩瀚威压压得虚空发出不堪重负的“咔嚓”脆响。',
      },
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '苍龙质问',
        mood: 'worried',
        hidePortrait: true,
        text: '太古苍龙的声音如同万雷滚过星海：“区区异界凡魂，不过炼气筑基之微末起点，竟敢携一众小辈踏足太古星渊？天道星潮轮回万载，岂是尔等蝼蚁可以抗衡！”',
      },
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '你的终极名场面',
        mood: 'happy',
        hidePortrait: true,
        text: '面对足以让化神大能腿软的太古真龙威压，狂风吹得你衣袂猎猎作响。你非但没退后半步，反而淡定地从怀里掏出满电发光的折叠屏玉简，切到前置留影阵法，背对着万丈苍龙咔嚓比了个大大的剪刀手！',
      },
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '你的战前宣言',
        mood: 'happy',
        hidePortrait: true,
        text: '“家人们谁懂啊！！半年前我还在写字楼凌晨三点改第 18 版 PPT，今天居然站在九霄星海里跟太古真龙对线了！老铁们点赞星火刷起来——什么天道轮回、什么百年死卦，今天全村的希望都在这儿，道侣助战全员上阵，给我干它！！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'happy',
        text: '姜知微举起绽放万丈花辉的灵杖笑得元气满满：“师弟冲呀！我的悬圃春风管够，今天就算被龙息擦到皮，我也能一秒把大家奶回满血！”',
      },
      {
        speakerId: 'pei_shuying',
        mood: 'happy',
        text: '裴疏影重剑一挥，赤红星火冲天而起：“哈哈哈！打完这条大龙，老娘这辈子在九霄吹牛都有资本了！”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'happy',
        text: '沈砚秋与你并肩踏出最后一步，霜雪剑意与你掌心的太素星印轰然合鸣，化作贯穿星海的璀璨剑虹。她唇角含笑，眸光温柔而炽烈：“莫要分神，这一战——我们一起赢！”',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“龙哥，商量个事，打赢了能借你两片龙鳞当纪念品不？”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'happy',
            text: '太古苍龙闻言龙瞳骤缩，万载威严遭到史无前例的挑衅，震怒龙吟掀翻星云：“放肆蝼蚁！竟敢觊觎本座星辰龙鳞？！”',
          },
          {
            speakerId: 'xie_fuguang',
            mood: 'happy',
            text: '谢扶光掩唇大笑，骨扇一展：“好主意！一片留着给小道友当纪念，另一片拿回蜃楼珍宝阁拍卖，起拍价十万灵石！姐妹们，干活啦！”',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'neutral',
            text: '“别光顾着贫嘴，龙息来了——全员迎战！”',
          },
        ],
        relationBonus: 8,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“打完这条大龙，我就带你们游遍九霄蜜月旅行！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'shy',
            text: '话音落下，并肩而立的众红颜竟齐齐微微一红耳尖！沈砚秋轻哼一声却握紧长剑，剑意瞬间暴涨三分：“……那你可得赢得漂漂亮亮，不许食言！”',
          },
          {
            speakerId: 'murong_fei',
            mood: 'happy',
            text: '慕容绯红唇微扬，血月魔焰直冲九霄：“第一站必须去沧溟海市买光全街糖葫芦！大泥鳅，快点乖乖挨打吧！”',
          },
        ],
        relationBonus: 10,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '正经修仙',
        branchTag: '真龙铲屎官BE',
        endingId: 'be_dragon_pet',
        label: '“龙哥别打架了，要不我天天给你挠下巴当专属铲屎官？”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'surprised',
            text: '你干脆把剑往地上一插，双手比划着给苍龙推销起“太古龙鳞抛光 SPA + 每日两小时现代脱口秀解闷 + 精准下巴止痒服务”。',
          },
          {
            speakerId: 'yun_qingluo',
            mood: 'surprised',
            text: '万万没想到，独自在星渊裂隙沉睡万年、早就寂寞到快长蘑菇的太古苍龙居然真的舒服地眯起了金色龙眼！它龙爪一探，精准把你捞上宽阔的龙背，甩下一句“此子深谙解闷大道，星潮本座先收了，人我带回龙宫当万年御用挠背官！”便化作金光遁入云海深处……',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'angry',
            text: '星渊边缘，七位盛装红颜面面相觑，风中凌乱：“……不是，他怎么连太古苍龙都能靠嘴炮应聘上岗啊？！”（触发 BE #06，可随时回溯重选！）',
          },
        ],
        relationBonus: 0,
        alignmentKey: 'cunning',
      },
    ],
    objectiveSummary: '前往「九霄外域 · 九霄星渊」击败终极 BOSS【太古星渊苍龙】',
    nextCtaLabel: '🐉 终极决战 · 挑战【太古星渊苍龙】',
    targetScene: 'wild_star_abyss',
    highlightAction: 'fight_wild_boss',
    targetEncounterId: 'celestial_star_dragon',
    checkCompleted: (s) => Boolean(s.worldFlags.passed_star_dragon_trial),
    turnInScene: 'taisu_terrace',
    turnInBeats: [
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '终极奥义 · 星轨重铸',
        mood: 'happy',
        hidePortrait: true,
        text: '惊天动地的决战终于迎来终章！在七位红颜的全力加持与你掌心【太素星印】的爆发下，最后一道融合霜雪、星花、蜃海、烬火、幽微、血月与天机的璀璨星火奥义贯破苍穹，精准击碎了太古苍龙眉心的暴走煞纹！',
      },
      {
        speakerId: 'yun_qingluo',
        speakerLabel: '苍龙归星 · 九霄清明',
        mood: 'happy',
        hidePortrait: true,
        text: '狂暴的赤红星煞如退潮般迅速消散。恢复清明的太古星渊苍龙发出一声充满赞许与释然的悠长龙吟，千丈龙躯化作漫天温暖如春的金色星雨，洋洋洒洒灌入下方太素观星阁的黄金星盘！',
      },
      {
        speakerId: 'su_wanxing',
        mood: 'happy',
        text: '太素星台上，百年裂隙在漫天金雨中轰然弥合，苏晚星手里的青铜监测盘发出悦耳清脆的提示音，所有警告红灯齐刷刷变成象征满分健康的翡翠绿！她激动得直接跳了起来：“修好了！！星盘底层内存泄漏彻底清零，九霄灵脉全面恢复稳定，再也没有百年星潮危机啦！”',
      },
      {
        speakerId: 'taisu_zhenren',
        mood: 'happy',
        text: '朝阳破开散尽的劫云，金红色的晨光洒满太素星台与百座仙山。阁主太素真人带领顾长风、白芷、陆寒舟与全宗弟子齐齐拱手，朗声笑道：“以异界之魂破百年死劫，救四宗苍生于星渊危难！自今日起，你便是太素观星阁千载难逢的传奇——【九霄星主】！”',
      },
      {
        speakerId: 'pei_shuying',
        mood: 'happy',
        text: '裴疏影豪迈地扛着重剑大笑，顺手朝你抛来一坛上好烈酒：“哈哈哈！今晚不醉不归，我哥已经在百炼台架好全蛟烤肉架了！”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'happy',
        text: '谢扶光优雅摇扇，眼波流转：“沧溟蜃楼今后三年的夜市花灯，全按星主的喜好来挂，如何？”',
      },
      {
        speakerId: 'murong_fei',
        mood: 'shy',
        text: '慕容绯抱臂傲娇轻哼：“少得意，打赢一条大龙而已……以后逛夜市买糖葫芦，可别忘了叫本宫！”',
      },
      {
        speakerId: 'yun_qingluo',
        mood: 'happy',
        text: '云清洛望着澄澈如洗的蔚蓝天际，温柔笑道：“从今往后，九霄星轨再无死卦，皆由我们自己书写。”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'shy',
        text: '晨风拂过沈砚秋温柔含笑的眉眼。她收剑入鞘，轻轻走到你身旁，声音清冽而柔软：“星盘重归宁静，山河无恙。……辛苦了。从今往后，这九霄红尘，有你一席之地。”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'happy',
        text: '姜知微端着刚焙好的热腾腾星露灵茶跑过来，笑眼弯弯地看着你：“主线虽然圆满通关啦，但我们的修仙故事才刚刚开始！接下来你可以解锁属于你的专属真结局，也可以继续在六大势力自由游历、收集全部红颜换装与灵宠、挑战十六大悬赏妖兽，随时开启下一段奇遇！”',
      },
    ],
    rewards: {
      cultivation: 300,
      spiritStones: 500,
      itemId: 'ningxing_dew',
      relationBonus: {
        shen_yanqiu: 15,
        jiang_zhiwei: 15,
        xie_fuguang: 15,
        pei_shuying: 15,
        yun_qingluo: 15,
        murong_fei: 15,
        su_wanxing: 15,
      },
      flag: 'main_story_cleared',
    },
  },
];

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

export const TEN_DAY_LETTERS: TenDayLetterDef[] = [
  {
    senderId: 'jiang_zhiwei',
    title: '姜知微的传音飞书',
    body: '“师弟！你上次画在纸上的那个叫‘珍珠奶茶’的秘方，我用灵奶和黑玉灵珠试做了一锅，居然香得把长老都引来了！分你一碗顺便塞了颗凝气丹～”',
    rewardText: '姜知微好感 +5 · 修为 +25 · 星露凝气丹×1',
    cultivation: 25,
    relationDelta: 5,
    itemId: 'ningqi_pill',
  },
  {
    senderId: 'xie_fuguang',
    title: '谢扶光的分红飞剑',
    body: '“小财神，按你教的‘满百灵石减十块+限量盲盒’套路，云崖夜市昨晚卖爆了！姐姐不是小气人，这袋分红灵石拿去花吧～”',
    rewardText: '谢扶光好感 +5 · 灵石 +85',
    spiritStones: 85,
    relationDelta: 5,
  },
  {
    senderId: 'shen_yanqiu',
    title: '沈砚秋的冷面叮嘱',
    body: '“听闻你昨日在星台躺平晒太阳，还称之为什么‘精神充电’？……罢了，见你近日修行还算勤勉，这几张剑意笔记留给你参悟，莫要懈怠。”',
    rewardText: '沈砚秋好感 +6 · 修为 +38',
    cultivation: 38,
    relationDelta: 6,
  },
  {
    senderId: 'yun_qingluo',
    title: '云清洛的星象奇占',
    body: '“昨晚我替你占了一卦，星盘竟拼出四个奇怪的异界符文叫‘W-i-F-i 满格’……虽不知何意，但卦象大吉，附赠灵茶一盒祝你仙途顺遂。”',
    rewardText: '云清洛好感 +6 · 悬圃凝星茶×1 · 灵石 +40',
    spiritStones: 40,
    relationDelta: 6,
    itemId: 'ningxing_tea',
  },
  {
    senderId: 'pei_shuying',
    title: '裴疏影的战书与零食',
    body: '“喂！听说你在夜市吹牛说自己单手能打十个筑基？下次演武场别跑！顺手给你捎了点灵石和烤灵鹿肉，吃饱了才经打！”',
    rewardText: '裴疏影好感 +6 · 修为 +30 · 灵石 +50',
    cultivation: 30,
    spiritStones: 50,
    relationDelta: 6,
  },
  {
    senderId: 'murong_fei',
    title: '慕容绯的绯月秘笺',
    body: '“小道士，云崖赌石坊今晚新到一批太古紫晶原石。本少宫主替你留了最邪门的一块——赢了分我一半，输了就来绯月魔宫给我端茶倒水！”',
    rewardText: '慕容绯好感 +7 · 灵石 +90',
    spiritStones: 90,
    relationDelta: 7,
  },
  {
    senderId: 'su_wanxing',
    title: '苏晚星的阵法优化报告',
    body: '“我按你说的‘并发多线程’思路重构了太素星盘聚灵阵，灵气吞吐率提升了 47%！这是给你分发的绩效修为与灵茶，记得来百草悬圃帮我做联调测试。”',
    rewardText: '苏晚星好感 +7 · 修为 +42 · 悬圃凝星茶×1',
    cultivation: 42,
    relationDelta: 7,
    itemId: 'ningxing_tea',
  },
];

export const FUNNY_DATE_SCRIPTS: Record<
  CharacterId,
  Array<{ prompt: string; reply: string; mood: MoodType }>
> = {
  shen_yanqiu: [
    {
      prompt: '你问她：“师姐，你每天在雪峰练剑不冷吗？要不我给你画个羽绒服图纸？”',
      reply: '沈砚秋收剑入鞘，眼底闪过一丝笑意：“剑修以灵力御寒，何须……等等，你画的这圆滚滚像雪球一样的衣裳，真能保暖？”',
      mood: 'surprised',
    },
    {
      prompt: '你悄悄递上一杯热茶：“师姐别卷了，修仙讲究劳逸结合，今天咱俩一起摸半小时鱼。”',
      reply: '沈砚秋耳尖微红，接过茶盏轻啜一口：“……仅此一次。下不为例。”',
      mood: 'shy',
    },
  ],
  jiang_zhiwei: [
    {
      prompt: '你神秘兮兮地教她：“知微，咱们把灵草按克数精确称重，以后你就是修仙界第一位米其林三星炼丹师！”',
      reply: '姜知微眼睛亮晶晶的：“米其林三星听起来比金丹大能还威风！师弟你快再教我两招！”',
      mood: 'happy',
    },
    {
      prompt: '你夸她烘焙的灵茶比现代网红奶茶好喝一万倍。',
      reply: '姜知微害羞地捧住脸颊：“哎呀你别这么夸啦……那我明天再给你多泡两壶！”',
      mood: 'shy',
    },
  ],
  xie_fuguang: [
    {
      prompt: '你跟她分析：“谢老板，云崖夜市缺个会员积分制，充一千灵石送 VIP 金卡！”',
      reply: '谢扶光折扇一合拍案叫绝：“好家伙，你这脑子不去沧溟海市当大掌柜真是屈才了！来来来，细说！”',
      mood: 'happy',
    },
    {
      prompt: '你调侃她笑起来太犯规，容易让人把买丹药的钱全掏空。',
      reply: '谢扶光凑近半步眨眨眼：“那小道友今天打算在姐姐这儿消费多少呀？”',
      mood: 'shy',
    },
  ],
  pei_shuying: [
    {
      prompt: '你一本正经建议她给重剑装个“RGB 跑马灯阵纹”，挥剑自带夜店灯光效果。',
      reply: '裴疏影先是一愣，随即大笑拍腿：“听着有点离谱……但好像真的很帅！回头找锻庭试试！”',
      mood: 'happy',
    },
    {
      prompt: '你夸她刚才演武那招回马枪帅得你想当场喊一声“姐带我飞”。',
      reply: '裴疏影难得有些不好意思地挠了挠眉梢：“咳，行吧，以后有人欺负你报我名字。”',
      mood: 'shy',
    },
  ],
  yun_qingluo: [
    {
      prompt: '你好奇地问：“清洛仙子，你这星盘能不能连上我老家的热搜，看看今天股市涨没涨？”',
      reply: '云清洛歪着头认真拨动星环：“‘股市’是哪一洲的灵脉？怎么听起来一片绿光……呀，你脸色怎么变了？”',
      mood: 'surprised',
    },
    {
      prompt: '你陪她在星台数星星，顺口讲了几个现代星座梗。',
      reply: '云清洛听得入迷，轻轻靠过来一点：“你讲的星空故事，比宗门古籍里有趣多了。”',
      mood: 'shy',
    },
  ],
  murong_fei: [
    {
      prompt: '你调侃她：“绯月少宫主整天穿这么飒，来正道宗门卧底是不是顺便来蹭免费空调的？”',
      reply: '慕容绯红唇微扬，指尖绕起一缕赤红魔焰：“小道士嘴真欠……不过本宫确实挺喜欢看你被我逗得手忙脚乱的样子。”',
      mood: 'happy',
    },
    {
      prompt: '你递给她一串云崖夜市刚烤好的糖葫芦：“魔教少主也吃甜的吧？”',
      reply: '慕容绯眸光微微一柔，接过去轻咬一口：“……算你有点良心。下次谁欺负你，本宫替你烧了他山门。”',
      mood: 'shy',
    },
  ],
  su_wanxing: [
    {
      prompt: '你问她：“苏首席，你这浮空机关鹤能不能加上自动驾驶和语音导航？”',
      reply: '苏晚星扶了扶单片灵镜，眼睛瞬间放光：“语音导航？绝妙架构！走，去我工坊画个 V2.0 蓝图！”',
      mood: 'surprised',
    },
    {
      prompt: '你心疼她熬夜画阵法图纸，顺手递上一杯热灵茶：“别当修仙界 007 了，先喝口茶。”',
      reply: '苏晚星耳根一红，小声嘟囔：“才、才没有熬夜……不过这杯茶，温度刚好 65 度，我很喜欢。”',
      mood: 'shy',
    },
  ],
  taisu_zhenren: [
    {
      prompt: '你向掌门汇报工作时脱口而出“本季度宗门灵气 KPI 稳中向好”。',
      reply: '太素真人抚须沉思良久：“虽不知‘凯匹艾’为何物，但听着颇有大道至简之韵味，甚好！”',
      mood: 'happy',
    },
  ],
  gu_changfeng: [
    {
      prompt: '你跟顾长风请教宗门八卦。',
      reply: '顾长风笑呵呵地提点你几句修炼窍门，还塞了几块灵石。',
      mood: 'happy',
    },
  ],
  lu_hanzhou: [
    {
      prompt: '你调侃陆寒舟整天板着脸容易长皱纹。',
      reply: '陆寒舟冷哼一声：“少废话，有空多练两套剑法！”（嘴硬心软地指点了你两招）',
      mood: 'neutral',
    },
  ],
  bai_zhi: [
    {
      prompt: '你向白芷请教灵草保养秘诀。',
      reply: '白芷温声细语为你讲解药理，你顿觉心境清明。',
      mood: 'happy',
    },
  ],
  pei_lie: [
    {
      prompt: '你跟裴烈聊锻造黑科技。',
      reply: '裴烈哈哈大笑：“你小子想法够野，改天一起喝两坛！”',
      mood: 'happy',
    },
  ],
  xiao_chen: [
    {
      prompt: '你冷不丁吐槽萧沉的造型像反派专业户。',
      reply: '萧沉脸色一沉，甩袖离去。',
      mood: 'angry',
    },
  ],
  jiu_niang: [
    {
      prompt: '你向九娘打听云崖夜市的奇闻轶事。',
      reply: '九娘抿嘴一笑，顺手送你几条值钱的江湖消息。',
      mood: 'happy',
    },
  ],
  mo_xuanzi: [
    {
      prompt: '你与墨玄子探讨阵法原理。',
      reply: '墨玄子若有所思地点点头。',
      mood: 'neutral',
    },
  ],
};
