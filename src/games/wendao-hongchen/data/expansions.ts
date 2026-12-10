import type { CharacterId, RegionId, XiuxianSaveState } from '../types';

// ==================== 1. 宗门晋升体系 & 九霄天骄大比 ====================
export interface SectRankDef {
  rank: 0 | 1 | 2 | 3 | 4;
  title: string;
  stipendStones: number;
  requirementText: string;
  checkEligible: (save: XiuxianSaveState) => boolean;
}

export const SECT_RANKS: SectRankDef[] = [
  {
    rank: 0,
    title: '外门弟子',
    stipendStones: 20,
    requirementText: '初入太素观星阁，每旬发放基础俸禄 20 灵石',
    checkEligible: () => true,
  },
  {
    rank: 1,
    title: '内门弟子',
    stipendStones: 45,
    requirementText: '达到【炼气中期】及以上，且宗门声望 >= 30',
    checkEligible: (s) => (s.player.realmIndex > 0 || s.player.realmStage >= 1) && (s.player.reputation ?? 0) >= 30,
  },
  {
    rank: 2,
    title: '真传弟子',
    stipendStones: 85,
    requirementText: '达到【筑基初期】及以上，且完成宗门小比/荒坡试炼（或大比晋级）',
    checkEligible: (s) =>
      s.player.realmIndex >= 1 &&
      Boolean(s.worldFlags.won_cloud_trial || s.worldFlags.defeated_cliff_wolf || s.worldFlags.tournament_round_1_won),
  },
  {
    rank: 3,
    title: '星台副执剑',
    stipendStones: 140,
    requirementText: '达到【金丹初期】及以上，且在【九霄天骄大比】夺魁',
    checkEligible: (s) => s.player.realmIndex >= 2 && Boolean(s.worldFlags.won_jiuxiao_tournament),
  },
  {
    rank: 4,
    title: '太素星主',
    stipendStones: 250,
    requirementText: '达到【元婴初期】及以上，且完成主线山海同契/终局试炼',
    checkEligible: (s) => s.player.realmIndex >= 3 && Boolean(s.worldFlags.q11_done || s.worldFlags.main_story_cleared),
  },
];

export interface TournamentRoundDef {
  round: 1 | 2 | 3;
  title: string;
  opponentName: string;
  opponentId: CharacterId;
  encounterId: string;
  introText: string;
  trashTalkOptions: Array<{
    id: string;
    label: string;
    effectDesc: string;
    playerAtkBonusPct: number;
    enemyDefDown?: boolean;
    requiresExpose?: boolean;
  }>;
}

export const TOURNAMENT_ROUNDS: TournamentRoundDef[] = [
  {
    round: 1,
    title: '初轮 · 剑坪锋芒战',
    opponentName: '内门剑修 · 陆寒舟',
    opponentId: 'lu_hanzhou',
    encounterId: 'duel_lu_hanzhou',
    introText: '陆寒舟横剑登台：“外门蹿升得这般快，今日在九霄天骄榜前，便让我称称你的斤两！”',
    trashTalkOptions: [
      {
        id: 'tt_lu_praise',
        label: '“陆师兄剑气如虹，不过昨夜沈师姐指点过我几招，今日正想印证一番。”',
        effectDesc: '陆寒舟心绪微乱，我方首轮攻击 +12%',
        playerAtkBonusPct: 12,
      },
      {
        id: 'tt_lu_respect',
        label: '“请陆师兄赐教，太素同门点到为止！”',
        effectDesc: '稳健起手，全队攻击 +6%',
        playerAtkBonusPct: 6,
      },
    ],
  },
  {
    round: 2,
    title: '半决赛 · 熔火重锤对决',
    opponentName: '烬火少庭主 · 裴烈',
    opponentId: 'pei_lie',
    encounterId: 'duel_pei_lie',
    introText: '裴烈扛着熔火重锤大步跨上擂台：“听说你近来与我妹走得颇近？先接住我三锤再说！”',
    trashTalkOptions: [
      {
        id: 'tt_pei_sister',
        label: '“疏影姑娘昨夜说谁赢了便请谁饮十坛烈酒，裴兄承让了！”',
        effectDesc: '裴烈护妹心切攻势微露破绽，我方攻击 +15%',
        playerAtkBonusPct: 15,
      },
      {
        id: 'tt_pei_fair',
        label: '“锤剑交锋各凭本事，请裴兄全力以赴！”',
        effectDesc: '以武会友，我方攻击 +8%',
        playerAtkBonusPct: 8,
      },
    ],
  },
  {
    round: 3,
    title: '决赛 · 宿敌暗算揭穿战',
    opponentName: '蜃楼首徒 · 萧沉',
    opponentId: 'xiao_chen',
    encounterId: 'duel_xiao_chen',
    introText: '萧沉冷笑登台，袖口隐约泛起一缕幽紫毒芒：“区区太素外门弟子，也配与本少争天骄魁首与扶光师妹？”',
    trashTalkOptions: [
      {
        id: 'tt_xiao_expose',
        label: '【当众揭穿暗藏毒针】“萧公子袖里藏着黑市淬毒暗器，四宗执事皆在台下看着呢！”',
        effectDesc: '萧沉被迫交出毒针心态失衡，敌方护盾削减 25%！',
        playerAtkBonusPct: 20,
        enemyDefDown: true,
        requiresExpose: true,
      },
      {
        id: 'tt_xiao_clash',
        label: '“废话少说，今日便让你见识太素星剑的锋芒！”',
        effectDesc: '气势压制，我方攻击 +12%',
        playerAtkBonusPct: 12,
      },
    ],
  },
];

// ==================== 2. 渡劫仪式 & 15个本命道果词条 ====================
export interface DestinyPerkDef {
  id: string;
  name: string;
  tag: string;
  desc: string;
  rarity: 'SSR' | 'SR';
}

export const DESTINY_PERKS: DestinyPerkDef[] = [
  {
    id: 'perk_diligent_dao',
    name: '道心如磐',
    tag: '苦修大进',
    desc: '每旬最大精力 AP +1，打坐与练剑修为收益提升 25%',
    rarity: 'SSR',
  },
  {
    id: 'perk_harem_shield',
    name: '八面玲珑心',
    tag: '化解修罗',
    desc: '触发多人修罗场风波时免疫掉好感惩罚，且在场红颜好感 +3',
    rarity: 'SSR',
  },
  {
    id: 'perk_heart_seal',
    name: '红颜同心印',
    tag: '战力核心',
    desc: '战斗全队速度 +15%、暴击 +15%，开局额外 +2 点星火',
    rarity: 'SSR',
  },
  {
    id: 'perk_star_eye',
    name: '星眸破妄',
    tag: '神识破伪',
    desc: '神识辨妖与星阵破译更敏锐，秘境陷阱伤害减半',
    rarity: 'SR',
  },
  {
    id: 'perk_lucky_star',
    name: '天眷气运',
    tag: '奇珍暴涨',
    desc: '云崖赌石与秘境寻宝收获大幅提升，收益 +30%',
    rarity: 'SSR',
  },
  {
    id: 'perk_lightning_rod',
    name: '紫霄避雷体',
    tag: '雷劫克星',
    desc: '渡劫心魔考验额外稳定心境，战斗受雷系伤害降低 25%',
    rarity: 'SR',
  },
  {
    id: 'perk_merchant_favor',
    name: '海市贵客令',
    tag: '坊市优惠',
    desc: '云崖坊市与珍宝阁购物永久享受七五折优惠',
    rarity: 'SSR',
  },
  {
    id: 'perk_pill_master',
    name: '丹火通玄',
    tag: '丹道满纹',
    desc: '丹炉控火容错大幅提升，极品丹成率提高且成丹产量 +1',
    rarity: 'SR',
  },
  {
    id: 'perk_eloquence',
    name: '兰心妙辩',
    tag: '言辞机敏',
    desc: '暗访话术与说服力大幅增强，事件额外获得机变与声望',
    rarity: 'SR',
  },
  {
    id: 'perk_ten_li_sword',
    name: '十里剑魂',
    tag: '一剑破万法',
    desc: '战斗全体友方攻击力提升 18%，普攻剑气附带额外穿透',
    rarity: 'SSR',
  },
  {
    id: 'perk_calm_mind',
    name: '清心自在诀',
    tag: '稳心养气',
    desc: '每旬结束自动回复 +10 心境并获宗门清修补贴 +25 灵石',
    rarity: 'SR',
  },
  {
    id: 'perk_tanghulu',
    name: '雅礼知音',
    tag: '赠礼增效',
    desc: '向任意红颜当面赠礼时好感度加成提升 30%',
    rarity: 'SR',
  },
  {
    id: 'perk_healer_dad',
    name: '回春妙手',
    tag: '续航拉满',
    desc: '战斗中所有治疗技能回复量提升 30%',
    rarity: 'SR',
  },
  {
    id: 'perk_fast_charge',
    name: '星脉回流',
    tag: '星火充沛',
    desc: '战斗中普攻有 60% 概率额外回复 1 点星火',
    rarity: 'SSR',
  },
  {
    id: 'perk_elixir_body',
    name: '百草灵体',
    tag: '药力倍增',
    desc: '服用丹药或灵茶时修为与气血回复效果提升 35%',
    rarity: 'SR',
  },
];

export const DESTINY_PERK_BY_ID: Record<string, DestinyPerkDef> = DESTINY_PERKS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, DestinyPerkDef>,
);

export interface TribulationQuestionDef {
  id: string;
  realmLabel: string;
  prompt: string;
  options: Array<{ id: string; label: string; outcomeText: string; bonusMindset: number }>;
}

export function getTribulationQuestionForRealm(nextRealmIndex: number): TribulationQuestionDef {
  if (nextRealmIndex <= 1) {
    return {
      id: 'trib_zhuji',
      realmLabel: '筑基天劫 · 经脉暗伤心魔',
      prompt: '劫云压顶，心魔幻象化作昔日嘲笑你“残缺伪灵根永无出头之日”的陆寒舟与满堂讥讽目光，你该如何破此心魔？',
      options: [
        {
          id: 'sword_break',
          label: '“昔日微末又如何？今日我便以手中剑斩碎所有轻视！”',
          outcomeText: '剑光劈碎幻象，道心通透暴涨！',
          bonusMindset: 15,
        },
        {
          id: 'calm_heart',
          label: '“外物讥讽如浮云过眼，我修我道，何须向旁人自证。”',
          outcomeText: '心境如镜，心魔自行消散！',
          bonusMindset: 14,
        },
      ],
    };
  }
  if (nextRealmIndex === 2) {
    return {
      id: 'trib_jindan',
      realmLabel: '金丹雷劫 · 红尘问心劫',
      prompt: '九重紫雷之中，心魔化作问道古碑，冷声质问：“大道无情，断情绝爱方可直指长生。你身边红颜牵绊甚重，可愿舍情证道？”',
      options: [
        {
          id: 'keep_love',
          label: '“若飞升须弃尽所爱之人，那这无情大道不修也罢！”',
          outcomeText: '霸气破阵，红颜护法灵光瞬间与你共鸣！',
          bonusMindset: 16,
        },
        {
          id: 'both_way',
          label: '“红尘即道场，佳人与大道我皆以手中剑护之！”',
          outcomeText: '心魔烟消云散，金丹雏形圆润无瑕！',
          bonusMindset: 15,
        },
      ],
    };
  }
  return {
    id: 'trib_yuanying',
    realmLabel: '元婴以上 · 寂灭星台终劫',
    prompt: '万丈天劫将至，幻象里整个太素星台空无一人，只剩你独自面对浩瀚冰冷的九霄星海。你选择如何回应？',
    options: [
      {
        id: 'recall',
        label: '“我有师姐的剑、知微的茶、红尘之誓——我从不是独行之人。”',
        outcomeText: '心念所至星海亮起万盏灯火，天劫尽数化为道果！',
        bonusMindset: 20,
      },
      {
        id: 'laugh',
        label: '“纵然星海无垠，我自一剑破空、踏碎寂灭！”',
        outcomeText: '元婴破壳而出，傲立九霄雷海之上！',
        bonusMindset: 18,
      },
    ],
  };
}

// ==================== 3. 珍宝阁拍卖行 ====================
export interface AuctionLotDef {
  id: string;
  name: string;
  desc: string;
  startPrice: number;
  xiaoChenMaxBid: number;
  rewardType: 'item' | 'core' | 'relation' | 'cultivation';
  itemId?: string;
  coreId?: string;
  relationCharId?: CharacterId;
  relationDelta?: number;
  cultivationBonus?: number;
}

export const AUCTION_LOTS: AuctionLotDef[] = [
  {
    id: 'lot_pills',
    name: '九转护脉丹匣（×2枚）',
    desc: '珍稀疗伤破境仙丹礼盒，服用可暴涨修为与心境',
    startPrice: 60,
    xiaoChenMaxBid: 130,
    rewardType: 'item',
    itemId: 'ningxing_dew',
  },
  {
    id: 'lot_star_iron',
    name: '太古星铁矿核',
    desc: '裴疏影梦寐以求的锻兵神材，可强化本命法宝或当面赠予裴疏影大涨好感',
    startPrice: 120,
    xiaoChenMaxBid: 210,
    rewardType: 'core',
    coreId: 'core_wolf',
    relationCharId: 'pei_shuying',
    relationDelta: 12,
  },
  {
    id: 'lot_silk_tanghulu',
    name: '绯月绝版鎏金星纱锦盒',
    desc: '慕容绯暗中盯上的绝版孤品礼盒，拍下赠她好感直飙！',
    startPrice: 100,
    xiaoChenMaxBid: 180,
    rewardType: 'relation',
    relationCharId: 'murong_fei',
    relationDelta: 18,
  },
  {
    id: 'lot_astrolabe_key',
    name: '九转凝星花王 · 上古星盘秘钥',
    desc: '可根治姜知微寒脉之隐、同时蕴含海量太古星灵气（修为+120）',
    startPrice: 180,
    xiaoChenMaxBid: 280,
    rewardType: 'cultivation',
    relationCharId: 'jiang_zhiwei',
    relationDelta: 18,
    cultivationBonus: 120,
  },
];

// ==================== 4. 本命法宝 & 洞府基建 ====================
export interface ArtifactCoreDef {
  id: string;
  name: string;
  sourceDesc: string;
  passiveDesc: string;
  atkBonusPct: number;
  critBonusPct: number;
  hpBonus: number;
}

export const ARTIFACT_CORES: ArtifactCoreDef[] = [
  {
    id: 'core_wolf',
    name: '星煞狼牙核心',
    sourceDesc: '击败云崖星煞妖狼或拍卖行竞得',
    passiveDesc: '全队攻击 +10%，剑意更加凌厉',
    atkBonusPct: 10,
    critBonusPct: 3,
    hpBonus: 15,
  },
  {
    id: 'core_fox',
    name: '青丘赤狐灵火核',
    sourceDesc: '讨伐迷雾竹林九尾赤狐后凝练',
    passiveDesc: '全队暴击 +10%，攻击 +6%',
    atkBonusPct: 6,
    critBonusPct: 10,
    hpBonus: 10,
  },
  {
    id: 'core_dragon',
    name: '玄冥雷蛟逆鳞核',
    sourceDesc: '斩杀寒潭玄冥黑蛟获得',
    passiveDesc: '全队生命 +35，攻击 +12%',
    atkBonusPct: 12,
    critBonusPct: 5,
    hpBonus: 35,
  },
  {
    id: 'core_celestial',
    name: '太古苍龙星魂核',
    sourceDesc: '通过九霄星渊终局太古真龙试炼获得',
    passiveDesc: '全队攻击 +18%，暴击 +12%，生命 +50',
    atkBonusPct: 18,
    critBonusPct: 12,
    hpBonus: 50,
  },
];

export const ARTIFACT_CORE_BY_ID: Record<string, ArtifactCoreDef> = ARTIFACT_CORES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, ArtifactCoreDef>,
);

export interface CaveFacilityDef {
  key: 'spiritArray' | 'herbGreenhouse' | 'teaShop';
  name: string;
  icon: string;
  desc: string;
  upgradeCosts: [number, number, number];
  effectPerLevel: string;
}

export const CAVE_FACILITIES: CaveFacilityDef[] = [
  {
    key: 'spiritArray',
    name: '太素聚灵古阵',
    icon: '⚡',
    desc: '苏晚星亲手改良的双脉聚灵阵，每旬静修自动为你吸纳天地灵气。',
    upgradeCosts: [80, 160, 280],
    effectPerLevel: '每级每旬自动增加 +25 修为',
  },
  {
    key: 'herbGreenhouse',
    name: '恒温星露药圃',
    icon: '🌿',
    desc: '姜知微照料的灵雾药圃，每旬产出珍稀灵草与凝气物资。',
    upgradeCosts: [70, 150, 260],
    effectPerLevel: '每级每旬自动 +18 修为 & +15 灵石（满级额外掉丹药）',
  },
  {
    key: 'teaShop',
    name: '云崖凝星茶轩',
    icon: '🍵',
    desc: '与谢扶光、姜知微合伙经营的云崖灵茶雅轩，四宗修士纷至沓来。',
    upgradeCosts: [90, 170, 300],
    effectPerLevel: '每级每旬分红 +35 灵石 & 全体红颜好感 +1',
  },
];

// ==================== 5. 九霄风闻录 & 跨宗门奇遇 ====================
export interface JianghuNewsDef {
  id: string;
  title: string;
  tag: string;
  summary: string;
  effectText: string;
}

export const JIANGHU_NEWS_POOL: JianghuNewsDef[] = [
  {
    id: 'news_market_sale',
    title: '【风闻】沧溟海市岁末大集启幕',
    tag: '购物8.5折',
    summary: '谢扶光宣布海市举办“星海奇珍集”，云崖坊市全场商品限时八五折。',
    effectText: '本旬在坊市购物额外享受 8.5 折',
  },
  {
    id: 'news_lu_tanghulu',
    title: '【风闻】内门剑修陆寒舟竟偏爱山楂糖葫芦',
    tag: '赠礼翻倍',
    summary: '有外门弟子撞见素来冷傲的陆师兄在山门石阶旁独自品尝山楂糖葫芦。',
    effectText: '本旬向陆寒舟当面赠礼或互动，好感收益翻倍',
  },
  {
    id: 'news_pei_forge_bonus',
    title: '【风闻】烬火锻庭炉火大旺 · 广邀剑修论剑',
    tag: '练剑+修为',
    summary: '裴疏影今日心情极佳，在锻魂殿与试剑台练剑、切磋收益大增。',
    effectText: '本旬练剑额外 +15 修为，裴疏影好感额外 +6',
  },
  {
    id: 'news_realm_double',
    title: '【风闻】九霄星渊灵气喷发 · 秘境宝藏翻倍',
    tag: '掉率UP',
    summary: '幽微斋观测到星渊裂隙灵气异常活跃，秘境探索掉落大幅增加。',
    effectText: '本旬星渊秘境探索灵石与评分收益 +50%',
  },
  {
    id: 'news_su_overclock',
    title: '【风闻】天机器阁重修聚灵主阵',
    tag: '打坐+35%',
    summary: '苏晚星连夜疏通了山门聚灵阵滞塞节点，全太素打坐吐纳效率飙升。',
    effectText: '本旬在任意场景打坐修为收益提升 35%',
  },
  {
    id: 'news_murong_candy',
    title: '【风闻】绯月魔宫重金收购云崖蜜渍山楂',
    tag: '魔主开心',
    summary: '云崖夜市流传绯月少宫主斥重金包圆了整条长街的桂花糖葫芦。',
    effectText: '本旬去云崖夜市或绯月大殿互动，慕容绯好感额外 +5',
  },
  {
    id: 'news_herb_bloom',
    title: '【风闻】百草悬圃千年星露花同时绽放',
    tag: '采药+炼丹',
    summary: '姜知微欣喜发现今日药圃灵草药性纯度达到了十年峰值。',
    effectText: '本旬采摘灵草额外 +20 灵石，炼丹修为额外 +15',
  },
  {
    id: 'news_tournament_hype',
    title: '【风闻】九霄天骄大比四宗瞩目',
    tag: '大比盛况',
    summary: '各大宗门长老云集演武台，年轻天骄摩拳擦掌。',
    effectText: '本旬演武切磋或讨妖胜利声望 +5',
  },
];

export interface RegionEncounterDef {
  id: string;
  regionHint?: RegionId;
  title: string;
  desc: string;
  choices: Array<{
    label: string;
    resultText: string;
    stonesDelta?: number;
    cultDelta?: number;
    mindsetDelta?: number;
    charId?: CharacterId;
    relationDelta?: number;
    itemId?: string;
    itemCount?: number;
  }>;
}

export const REGION_RANDOM_ENCOUNTERS: RegionEncounterDef[] = [
  {
    id: 'enc_lost_pouch',
    regionHint: 'cangming_market',
    title: '云海灵舟失落储物袋',
    desc: '御剑飞掠云层时，迎面飘来一只从商盟货船掉落的储物小袋，内含碎灵石与丹药。',
    choices: [
      {
        label: '拾金不昧交还商盟（亲呈谢扶光）',
        resultText: '谢扶光对你品性赞不绝口，赏你灵石外还赠了一坛百花醉仙酿！',
        stonesDelta: 35,
        charId: 'xie_fuguang',
        relationDelta: 5,
        itemId: 'spirit_wine',
        itemCount: 1,
      },
      {
        label: '无主之物便自行收下',
        resultText: '收获一袋无主灵石和两颗凝气丹，已收入纳戒！',
        stonesDelta: 55,
        itemId: 'ningqi_pill',
        itemCount: 2,
      },
    ],
  },
  {
    id: 'enc_stray_sword',
    regionHint: 'taisu_sect',
    title: '偶遇沈砚秋雪夜御剑巡山',
    desc: '御剑中途恰好与巡山归来的沈砚秋并肩而过，她神色微冷却主动放慢了剑速。',
    choices: [
      {
        label: '递上一盏刚温好的热灵茶暖身',
        resultText: '沈砚秋轻啜一口，眉眼柔和许多，顺手递给你一卷古剑意拓片。',
        charId: 'shen_yanqiu',
        relationDelta: 6,
        mindsetDelta: 5,
        itemId: 'sword_rubbing',
        itemCount: 1,
      },
      {
        label: '请教两招御剑驭风法门',
        resultText: '她顺手点拨了你一套灵力流转法门，修为大进！',
        cultDelta: 35,
        charId: 'shen_yanqiu',
        relationDelta: 4,
      },
    ],
  },
  {
    id: 'enc_street_vendor',
    regionHint: 'cangming_market',
    title: '游方散修兜售古玉暗匣',
    desc: '路边一位戴斗笠的游方修士神秘拿出一个微光玉盒：“小友，30 灵石赌一把上古残卷？”',
    choices: [
      {
        label: '花 30 灵石买下玉盒！',
        resultText: '拆开竟是一卷太古星轨残卷！已稳稳收入纳戒！',
        stonesDelta: -30,
        cultDelta: 30,
        itemId: 'ancient_star_scroll',
        itemCount: 1,
      },
      {
        label: '婉言谢绝，留灵石赴珍宝阁',
        resultText: '理智克制，心态平稳，顺路采得一包凝星茶。',
        mindsetDelta: 5,
        itemId: 'ningxing_tea',
        itemCount: 1,
      },
    ],
  },
  {
    id: 'enc_su_drone',
    regionHint: 'taisu_sect',
    title: '天机器阁失控机关鹤迎面飞来',
    desc: '一只刻着「甲字肆号」的机关木鹤冒着白烟冲你飞来，后面追着气喘吁吁的苏晚星。',
    choices: [
      {
        label: '精准点中机关鹤背部的灵石锁扣',
        resultText: '苏晚星松了口气，塞给你灵石和一张她新绘的紫霄引雷符！',
        stonesDelta: 40,
        charId: 'su_wanxing',
        relationDelta: 6,
        itemId: 'thunder_talisman',
        itemCount: 1,
      },
      {
        label: '顺手帮她理顺两处错位阵纹',
        resultText: '苏晚星两眼放光，拉着你细问阵理并赠你一颗星露凝气丹！',
        cultDelta: 25,
        charId: 'su_wanxing',
        relationDelta: 7,
        itemId: 'ningqi_pill',
        itemCount: 1,
      },
    ],
  },
  {
    id: 'enc_murong_bet',
    regionHint: 'feiyue_palace',
    title: '绯月少宫主的街头小赌局',
    desc: '慕容绯百无聊赖地把玩着两枚红玉骰子：“小道士，猜单双？猜中本宫送你份好东西！”',
    choices: [
      {
        label: '“双数！猜中了便陪我同游夜市吃糖葫芦！”',
        resultText: '骰子落地正是双数，慕容绯挑眉一笑，抛给你一枚星髓灵果！',
        charId: 'murong_fei',
        relationDelta: 7,
        mindsetDelta: 6,
        itemId: 'star_fruit',
        itemCount: 1,
      },
      {
        label: '“不赌，直接请少宫主尝两串现买的桂花糖葫芦！”',
        resultText: '慕容绯轻哼一声，回赠你一坛绯月秘藏的百花醉仙酿。',
        stonesDelta: -15,
        charId: 'murong_fei',
        relationDelta: 8,
        itemId: 'spirit_wine',
        itemCount: 1,
      },
    ],
  },
  {
    id: 'enc_star_meteor',
    regionHint: 'youwei_pavilion',
    title: '九霄流萤星雨奇观',
    desc: '夜空忽然划过一道璀璨的星辉流星雨，灵气浓得几乎化露。',
    choices: [
      {
        label: '原地盘坐吸纳星辉吐纳',
        resultText: '趁着星雨吸纳海量星灵气，还凝出一滴九转凝星露收入纳戒！',
        cultDelta: 38,
        mindsetDelta: 8,
        itemId: 'ningxing_dew',
        itemCount: 1,
      },
      {
        label: '以星盘拓印奇观赠予云清洛共赏',
        resultText: '云清洛欣然收下星图拓片，回赠你一瓶清台护心丹！',
        charId: 'yun_qingluo',
        relationDelta: 6,
        mindsetDelta: 6,
        itemId: 'huxin_pill',
        itemCount: 1,
      },
    ],
  },
  {
    id: 'enc_herb_spirit_dew',
    regionHint: 'taisu_sect',
    title: '百草悬圃晨露凝霜奇遇',
    desc: '清晨药圃薄雾未散，一株千年灵藤恰好在石缝间结出两枚晶莹灵果，姜知微正提着小药锄四处张望。',
    choices: [
      {
        label: '摘下灵果与姜知微平分',
        resultText: '姜知微眉眼弯弯，收下一枚后把另一枚星髓灵果放进你的纳戒。',
        charId: 'jiang_zhiwei',
        relationDelta: 8,
        itemId: 'star_fruit',
        itemCount: 1,
      },
      {
        label: '顺手帮她清点药圃灵草',
        resultText: '忙碌半晌收获颇丰，姜知微塞给你一株寒潭冰莲作谢礼！',
        cultDelta: 22,
        charId: 'jiang_zhiwei',
        relationDelta: 6,
        itemId: 'frost_lotus',
        itemCount: 1,
      },
    ],
  },
  {
    id: 'enc_forge_phoenix_ash',
    regionHint: 'jinhuo_forge',
    title: '烬火地脉喷涌赤鸾真羽',
    desc: '锻庭外围熔岩灵泉骤然沸腾，一道火红流光冲天而起，竟是一片罕见的赤鸾流火羽！',
    choices: [
      {
        label: '以灵力护手凌空截下赤鸾羽',
        resultText: '赤羽温热不灼手，你稳稳将其收入纳戒，裴疏影在旁拍案叫好！',
        charId: 'pei_shuying',
        relationDelta: 5,
        itemId: 'phoenix_feather',
        itemCount: 1,
      },
      {
        label: '借地脉余火淬炼自身剑意',
        resultText: '火灵入体经脉通畅，修为暴涨，还捡到几块火精灵石！',
        cultDelta: 46,
        stonesDelta: 45,
        charId: 'pei_shuying',
        relationDelta: 4,
      },
    ],
  },
  {
    id: 'enc_forge_drunk_duel',
    regionHint: 'jinhuo_forge',
    title: '裴氏兄妹的炉边拼酒局',
    desc: '裴疏影和裴烈正围着火炉烤灵肉，见你路过立刻招手：“来得正好，喝赢了送你锻庭好酒！”',
    choices: [
      {
        label: '豪气干杯，顺便夸赞裴疏影锻兵手艺',
        resultText: '裴疏影大笑拍肩，直接往你纳戒塞了一坛百花醉仙酿！',
        charId: 'pei_shuying',
        relationDelta: 8,
        mindsetDelta: 6,
        itemId: 'spirit_wine',
        itemCount: 1,
      },
      {
        label: '借酒意切磋三招锻魂锤法',
        resultText: '筋骨大开，修为大涨，裴烈还塞给你 40 灵石赌注！',
        cultDelta: 36,
        stonesDelta: 40,
        charId: 'pei_lie',
        relationDelta: 6,
      },
    ],
  },
  {
    id: 'enc_mirage_antique',
    regionHint: 'cangming_market',
    title: '沧溟夜雾中的幽灵古玩船',
    desc: '海市深处浮出一艘挂着青灯的旧画舫，船头无主木匣里透出阵阵灵光。',
    choices: [
      {
        label: '投下 20 灵石买下青灯木匣',
        resultText: '匣中竟藏着一枚蜃海流光佩，转手或赠人都价值连城！',
        stonesDelta: -20,
        itemId: 'mirage_jade',
        itemCount: 1,
      },
      {
        label: '以神识抄录船舷上的古老禁制',
        resultText: '悟得一段奇异敛息法门，修为与心境齐升！',
        cultDelta: 40,
        mindsetDelta: 8,
      },
    ],
  },
  {
    id: 'enc_youwei_secret_scroll',
    regionHint: 'youwei_pavilion',
    title: '墨影藏书楼自动弹出的星匣',
    desc: '书架顶层一块星砖忽地松动，滑出一只尘封百年的紫檀星匣，云清洛轻声提醒你小心机关。',
    choices: [
      {
        label: '与云清洛联手拆解星锁',
        resultText: '星锁轻启，里面静静躺着一卷太古星轨残卷！',
        charId: 'yun_qingluo',
        relationDelta: 7,
        itemId: 'ancient_star_scroll',
        itemCount: 1,
      },
      {
        label: '只取匣旁散落的星晶灵石与清心丹',
        resultText: '安全落袋，获得 50 灵石与清台护心丹！',
        stonesDelta: 50,
        itemId: 'huxin_pill',
        itemCount: 1,
      },
    ],
  },
  {
    id: 'enc_feiyue_moon_spring',
    regionHint: 'feiyue_palace',
    title: '血月古坛下的幽冥寒泉',
    desc: '绯月魔宫后山石窟竟藏着一汪冰火交融的奇泉，泉眼处绽放着罕见的冰莲。',
    choices: [
      {
        label: '踏步采摘泉眼寒潭冰莲',
        resultText: '冰莲离根仍寒气森森，已妥善收入纳戒！',
        itemId: 'frost_lotus',
        itemCount: 1,
        cultDelta: 20,
      },
      {
        label: '引泉水洗涤灵脉祛除浊气',
        resultText: '灵台骤然清凉，心境大涨，修为精进不少！',
        cultDelta: 42,
        mindsetDelta: 12,
      },
    ],
  },
  {
    id: 'enc_wild_ancient_sword',
    regionHint: 'outer_wilds',
    title: '外域荒崖偶遇古剑修遗冢',
    desc: '荒崖枯松下插着半截锈迹斑斑的古剑，剑碑旁刻着前人留下的残缺剑诀与一枚玉符。',
    choices: [
      {
        label: '恭敬行礼后拓印碑上剑意',
        resultText: '古剑轻鸣致意，你得到一份古剑意拓片并感悟良多！',
        cultDelta: 32,
        itemId: 'sword_rubbing',
        itemCount: 1,
      },
      {
        label: '收走剑碑旁完好的紫霄引雷符',
        resultText: '引雷符灵纹依旧炽盛，已收入纳戒！',
        itemId: 'thunder_talisman',
        itemCount: 1,
        stonesDelta: 30,
      },
    ],
  },
  {
    id: 'enc_wild_spirit_cave',
    regionHint: 'outer_wilds',
    title: '外域迷雾中发现灵兽藏宝洞',
    desc: '循着淡淡果香拨开藤蔓，你撞见一处灵兽留下的隐秘山洞，石台上堆着亮晶晶的灵石与灵果。',
    choices: [
      {
        label: '取走灵果与灵石，留下一粒丹药结善缘',
        resultText: '收获星髓灵果与 65 灵石，道心愈发通透！',
        stonesDelta: 65,
        mindsetDelta: 5,
        itemId: 'star_fruit',
        itemCount: 1,
      },
      {
        label: '在洞中灵脉眼打坐半个时辰再走',
        resultText: '灵脉精纯无比，修为暴涨 55 点！',
        cultDelta: 55,
      },
    ],
  },
];

// ==================== 6. NG+ 多周目轮回 Meta Storage ====================
export interface NgPlusMetaState {
  reincarnationCount: number;
  unlockedEndingIds: string[];
  unlockedSkins: Array<{ charId: CharacterId; stage: 2 | 3 }>;
  unlockedPets: string[];
  carriedPerkId?: string;
}

const NG_PLUS_STORAGE_KEY = 'wendao_ng_plus_meta';

export function loadNgPlusMeta(): NgPlusMetaState {
  try {
    const raw = localStorage.getItem(NG_PLUS_STORAGE_KEY);
    if (!raw) {
      return { reincarnationCount: 0, unlockedEndingIds: [], unlockedSkins: [], unlockedPets: [] };
    }
    const parsed = JSON.parse(raw) as Partial<NgPlusMetaState>;
    return {
      reincarnationCount: parsed.reincarnationCount ?? 0,
      unlockedEndingIds: Array.isArray(parsed.unlockedEndingIds) ? parsed.unlockedEndingIds : [],
      unlockedSkins: Array.isArray(parsed.unlockedSkins) ? parsed.unlockedSkins : [],
      unlockedPets: Array.isArray(parsed.unlockedPets) ? parsed.unlockedPets : [],
      carriedPerkId: parsed.carriedPerkId,
    };
  } catch {
    return { reincarnationCount: 0, unlockedEndingIds: [], unlockedSkins: [], unlockedPets: [] };
  }
}

export function saveNgPlusMeta(meta: NgPlusMetaState): void {
  try {
    localStorage.setItem(NG_PLUS_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // ignore storage quota errors
  }
}
