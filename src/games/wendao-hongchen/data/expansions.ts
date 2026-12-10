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
    introText: '陆寒舟横剑登台：“外门蹿升得这么快，今日在九霄天骄榜前，让我称称你的斤两！”',
    trashTalkOptions: [
      {
        id: 'tt_lu_praise',
        label: '“陆师兄剑气如虹，不过昨晚被沈师姐夸过两句我就更想赢了。”',
        effectDesc: '陆寒舟心态波动，我方首轮攻击 +12%',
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
    introText: '裴烈扛着熔火重锤大步跨上擂台：“听说你最近跟我妹走得很近？先接住大舅哥三锤再说！”',
    trashTalkOptions: [
      {
        id: 'tt_pei_sister',
        label: '“疏影师姐昨晚说谁打赢了就请谁喝十坛烈酒，大舅哥承让！”',
        effectDesc: '裴烈护妹心切动作露破绽，我方攻击 +15%',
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
    introText: '萧沉冷笑登台，袖口隐约泛起一缕幽紫毒芒：“区区太素外门仔，也配跟本少抢天骄魁首与扶光师妹？”',
    trashTalkOptions: [
      {
        id: 'tt_xiao_expose',
        label: '【当众揭穿暗藏毒针】“萧公子袖里藏着黑市淬毒暗器，大比裁判都看着呢！”',
        effectDesc: '萧沉被迫交出毒针心态崩盘，敌方血盾等效削减 25%！',
        playerAtkBonusPct: 20,
        enemyDefDown: true,
        requiresExpose: true,
      },
      {
        id: 'tt_xiao_clash',
        label: '“废话少说，今日让你知道什么是天道版本答案！”',
        effectDesc: '气势压制，我方攻击 +12%',
        playerAtkBonusPct: 12,
      },
    ],
  },
];

// ==================== 2. 渡劫仪式 & 15个本命词条 ====================
export interface DestinyPerkDef {
  id: string;
  name: string;
  tag: string;
  desc: string;
  rarity: 'SSR' | 'SR';
}

export const DESTINY_PERKS: DestinyPerkDef[] = [
  {
    id: 'perk_996_king',
    name: '996 卷王之魂',
    tag: '效率爆表',
    desc: '每旬最大精力 AP +1，打坐与练剑修为收益提升 25%',
    rarity: 'SSR',
  },
  {
    id: 'perk_harem_shield',
    name: '端水大师免死金牌',
    tag: '修罗克星',
    desc: '触发多人修罗场事件时免疫掉好感惩罚，且全员额外好感 +3',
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
    id: 'perk_architect',
    name: '天道架构师权限',
    tag: '神识破伪',
    desc: '神识辨妖扫描提示更精准，秘境陷阱伤害减半',
    rarity: 'SR',
  },
  {
    id: 'perk_lucky_star',
    name: '欧皇附体',
    tag: '盲盒暴富',
    desc: '云崖赌石与秘境开箱暴击爆率大幅提升，收益 +30%',
    rarity: 'SSR',
  },
  {
    id: 'perk_lightning_rod',
    name: '紫霄避雷针',
    tag: '雷劫克星',
    desc: '后续渡劫心魔考验额外稳定心境，战斗受雷系伤害降低 25%',
    rarity: 'SR',
  },
  {
    id: 'perk_pdd_master',
    name: '拼夕夕砍价王',
    tag: '省钱神器',
    desc: '云崖坊市与珍宝阁购物永久享受 7.5 折至尊优惠',
    rarity: 'SSR',
  },
  {
    id: 'perk_coffee_alchemy',
    name: '科学控火宗师',
    tag: '丹道满纹',
    desc: '手冲科学炼丹几乎必出高纹仙丹，成丹产量 +1',
    rarity: 'SR',
  },
  {
    id: 'perk_party_a',
    name: '甲方话术大师',
    tag: '社交天花板',
    desc: '暗访话术与说服力大幅增强，事件额外获得机变与声望',
    rarity: 'SR',
  },
  {
    id: 'perk_ten_li_sword',
    name: '十里剑神',
    tag: '一剑破万法',
    desc: '战斗全体友方攻击力提升 18%，普攻剑气附带额外穿透',
    rarity: 'SSR',
  },
  {
    id: 'perk_paid_slacker',
    name: '带薪摸鱼达人',
    tag: '快乐修仙',
    desc: '每旬结束自动回复 +10 心境并白嫖 +25 灵石摸鱼津贴',
    rarity: 'SR',
  },
  {
    id: 'perk_tanghulu',
    name: '糖葫芦批发商',
    tag: '送礼神技',
    desc: '向任意红颜赠送礼物时好感度加成提升 30%',
    rarity: 'SR',
  },
  {
    id: 'perk_healer_dad',
    name: '急救奶爸',
    tag: '续航拉满',
    desc: '战斗中所有治疗技能回复量提升 30%',
    rarity: 'SR',
  },
  {
    id: 'perk_fast_charge',
    name: '快充体质',
    tag: '无限星火',
    desc: '战斗中普攻有 60% 概率额外回复 1 点星火',
    rarity: 'SSR',
  },
  {
    id: 'perk_dragon_hotpot',
    name: '全蛟火锅美食家',
    tag: '吃货之力',
    desc: '服用丹药或灵茶时修为与心境回复效果提升 35%',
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
      realmLabel: '筑基天劫 · 心魔幻境',
      prompt: '劫云压顶，一道心魔幻象忽然化作前世老板的语音连环 Call：“凌晨两点方案改完了吗？立刻上线改第 19 版！”你该如何破此心魔？',
      options: [
        {
          id: 'hangup',
          label: '“老子已经穿越成仙门天骄了，拉黑挂断！”',
          outcomeText: '一剑劈碎幻象玉简，道心通透暴涨！',
          bonusMindset: 15,
        },
        {
          id: 'ppt',
          label: '“已读不回，先用三道紫霄天雷帮他做个 PPT。”',
          outcomeText: '心魔被你反客为主的气势震碎！',
          bonusMindset: 12,
        },
      ],
    };
  }
  if (nextRealmIndex === 2) {
    return {
      id: 'trib_jindan',
      realmLabel: '金丹雷劫 · 红尘试炼',
      prompt: '九重紫雷之中，心魔化作“过年七大姑八大姨催婚局”，七嘴八舌问你：“什么时候结道侣、多少灵石彩礼？”',
      options: [
        {
          id: 'show_off',
          label: '“太素七仙子随便挑一个都比你们催的相亲对象强！”',
          outcomeText: '霸气破阵，红颜护法灵光瞬间与你共鸣！',
          bonusMindset: 15,
        },
        {
          id: 'meditate',
          label: '“大道在前、佳人在侧，何须旁人指点！”',
          outcomeText: '心魔烟消云散，金丹雏形圆润无瑕！',
          bonusMindset: 14,
        },
      ],
    };
  }
  return {
    id: 'trib_yuanying',
    realmLabel: '元婴以上 · 寂灭星台终劫',
    prompt: '万丈天劫将至，幻象里整个太素星台空无一人，只剩你独自面对浩瀚冰冷的宇宙虚空。你选择如何回应？',
    options: [
      {
        id: 'recall',
        label: '“我有师姐的剑、知微的茶、山海之誓——我从不是一个人。”',
        outcomeText: '心念所至星海亮起万盏灯火，天劫尽数化为道果！',
        bonusMindset: 20,
      },
      {
        id: 'laugh',
        label: '“区区寂灭也想吓唬社畜？我连周末加班都挺过来了！”',
        outcomeText: '元婴破壳而出，傲立九霄雷海之上！',
        bonusMindset: 18,
      },
    ],
  };
}

// ==================== 3. 珍宝阁拍卖行 & 截杀黑帆 ====================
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
    desc: '裴疏影梦寐以求的锻兵神材，可强化本命法宝或赠送裴疏影爆涨好感',
    startPrice: 120,
    xiaoChenMaxBid: 210,
    rewardType: 'core',
    coreId: 'core_wolf',
    relationCharId: 'pei_shuying',
    relationDelta: 12,
  },
  {
    id: 'lot_silk_tanghulu',
    name: '绯月绝版鎏金星纱 & 糖葫芦锦盒',
    desc: '慕容绯暗中盯上的绝版孤品礼盒，拍下赠她好感直飙！',
    startPrice: 100,
    xiaoChenMaxBid: 180,
    rewardType: 'relation',
    relationCharId: 'murong_fei',
    relationDelta: 18,
  },
  {
    id: 'lot_astrolabe_key',
    name: '九转凝星花王 / 上古星盘秘钥',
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
    name: '并发聚灵大阵',
    icon: '⚡',
    desc: '苏晚星设计的双通道聚灵阵，每旬结束自动为你挂机吸纳灵气。',
    upgradeCosts: [80, 160, 280],
    effectPerLevel: '每级每旬自动增加 +25 修为',
  },
  {
    key: 'herbGreenhouse',
    name: '自动化智能药圃',
    icon: '🌿',
    desc: '姜知微照料的恒温药圃，每旬自动产出一份灵草与凝气物资。',
    upgradeCosts: [70, 150, 260],
    effectPerLevel: '每级每旬自动 +18 修为 & +15 灵石（满级额外掉丹药）',
  },
  {
    key: 'teaShop',
    name: '红颜联名奶茶店',
    icon: '🧋',
    desc: '与谢扶光、姜知微合伙经营的仙界奶茶分店，全九霄修士排队抢购。',
    upgradeCosts: [90, 170, 300],
    effectPerLevel: '每级每旬分红 +35 灵石 & 全体红颜好感 +1',
  },
];

// ==================== 5. 九霄玉简热搜榜 & 跨宗门奇遇 ====================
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
    title: '【热搜 #1】沧溟海市清仓大促！',
    tag: '购物8.5折',
    summary: '谢扶光宣布海市举办“双十一仙品节”，云崖坊市全场商品限时八五折。',
    effectText: '本旬在坊市购物额外享受 8.5 折（可与砍价天赋叠加）',
  },
  {
    id: 'news_lu_tanghulu',
    title: '【热搜 #2】惊爆！内门天骄陆寒舟竟是糖葫芦重度爱好者',
    tag: '送礼翻倍',
    summary: '不知谁用留影石拍到陆师兄在山门墙角偷偷啃两串山楂糖葫芦。',
    effectText: '本旬向陆寒舟赠送礼物或互动，好感收益翻倍',
  },
  {
    id: 'news_pei_forge_bonus',
    title: '【热搜 #3】烬火锻庭炉火大旺 · 免费开炉助拳',
    tag: '练剑+修为',
    summary: '裴疏影今日心情极佳，在锻魂殿与试剑台练剑、互动收益暴涨。',
    effectText: '本旬练剑额外 +15 修为，裴疏影好感额外 +6',
  },
  {
    id: 'news_realm_double',
    title: '【热搜 #4】九霄星渊灵气喷发 · 秘境宝藏翻倍',
    tag: '掉率UP',
    summary: '幽微斋观测到星渊裂隙能量异常活跃，秘境搜打撤掉落大幅增加。',
    effectText: '本旬星渊秘境探索灵石与评分收益 +50%',
  },
  {
    id: 'news_su_overclock',
    title: '【热搜 #5】天机器阁发布《聚灵阵 V3.0 补丁》',
    tag: '打坐+35%',
    summary: '苏晚星连夜修复了灵气阻塞 Bug，全太素打坐吐纳效率飙升。',
    effectText: '本旬在任意场景打坐修为收益提升 35%',
  },
  {
    id: 'news_murong_candy',
    title: '【热搜 #6】绯月魔宫收购全九霄山楂果',
    tag: '魔主开心',
    summary: '云崖夜市流传绯月少宫主斥重金包圆了整条街的冰糖葫芦。',
    effectText: '本旬去云崖夜市或绯月大殿互动，慕容绯好感额外 +5',
  },
  {
    id: 'news_herb_bloom',
    title: '【热搜 #7】百草悬圃千年星露花同时绽放',
    tag: '采药+炼丹',
    summary: '姜知微兴奋地表示今天采药与炼丹的药性纯度达到了历史峰值。',
    effectText: '本旬采摘灵草额外 +20 灵石，炼丹修为额外 +15',
  },
  {
    id: 'news_tournament_hype',
    title: '【热搜 #8】九霄天骄大比盘口热度登顶！',
    tag: '大比热潮',
    summary: '各大宗门都在押注本届黑马弟子，演武场气氛燃到顶点。',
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
    title: '路遇云海灵舟掉包',
    desc: '御剑飞掠云层时，迎面飘来一只从商盟货船掉落的鼓囊囊储物小袋，里面似乎装着碎灵石与丹药。',
    choices: [
      {
        label: '捡起来顺便帮商盟拾金不昧（交给谢扶光）',
        resultText: '谢扶光对你品性赞不绝口，赏你灵石外还赠了一坛百花醉仙酿！',
        stonesDelta: 35,
        charId: 'xie_fuguang',
        relationDelta: 5,
        itemId: 'spirit_wine',
        itemCount: 1,
      },
      {
        label: '这叫天降横财，低调揣进自己纳戒',
        resultText: '白捡一袋无主灵石和两颗凝气丹，已收入纳戒！',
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
    desc: '御剑中途恰好与巡逻归来的沈砚秋并肩而过，她神色微冷却主动放慢了剑速。',
    choices: [
      {
        label: '递上一杯刚温好的热灵茶暖身',
        resultText: '沈砚秋轻啜一口，眉眼柔和许多，顺手递给你一卷古剑意拓片。',
        charId: 'shen_yanqiu',
        relationDelta: 6,
        mindsetDelta: 5,
        itemId: 'sword_rubbing',
        itemCount: 1,
      },
      {
        label: '请教两招御剑加速小技巧',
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
    title: '神秘游方摊贩兜售“古法盲盒”',
    desc: '路边一位戴斗笠的游方修士神秘兮兮拿出一个发光玉盒：“小友，30 灵石赌一把上古残卷？”',
    choices: [
      {
        label: '花 30 灵石赌一把！',
        resultText: '拆开竟是一卷太古星轨残卷！已稳稳收入纳戒！',
        stonesDelta: -30,
        cultDelta: 30,
        itemId: 'ancient_star_scroll',
        itemCount: 1,
      },
      {
        label: '谢绝，省下灵石留着逛珍宝阁',
        resultText: '理智消费，心态平稳，还顺路捡到一包凝星茶。',
        mindsetDelta: 5,
        itemId: 'ningxing_tea',
        itemCount: 1,
      },
    ],
  },
  {
    id: 'enc_su_drone',
    regionHint: 'taisu_sect',
    title: '天机器阁失控机关鹤迎面撞来',
    desc: '一只写着“Test-04”的机关鹤冒着白烟冲你飞来，后面追着气喘吁吁的苏晚星。',
    choices: [
      {
        label: '精准掐住机关鹤电源开关（灵石槽）',
        resultText: '苏晚星松了口气，塞给你灵石和一张她新画的紫霄引雷符！',
        stonesDelta: 40,
        charId: 'su_wanxing',
        relationDelta: 6,
        itemId: 'thunder_talisman',
        itemCount: 1,
      },
      {
        label: '顺便帮她重写了两行阵法逻辑',
        resultText: '苏晚星两眼放光，拉着你加了好友还送你一颗星露凝气丹！',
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
        label: '“双数！而且猜中了要你陪我吃糖葫芦！”',
        resultText: '骰子落地正是双数，慕容绯挑眉一笑，抛给你一枚星髓灵果！',
        charId: 'murong_fei',
        relationDelta: 7,
        mindsetDelta: 6,
        itemId: 'star_fruit',
        itemCount: 1,
      },
      {
        label: '“不猜，直接送你两串现买的糖葫芦！”',
        resultText: '慕容绯哼了一声，回赠你一坛绯月秘藏的百花醉仙酿。',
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
    desc: '夜空忽然划过一道璀璨的星辉流星雨，灵气浓得几乎液化。',
    choices: [
      {
        label: '原地悬停吸纳星辉吐纳',
        resultText: '趁着星雨狂吸一波灵气，还凝出一滴九转凝星露收入纳戒！',
        cultDelta: 38,
        mindsetDelta: 8,
        itemId: 'ningxing_dew',
        itemCount: 1,
      },
      {
        label: '用折叠屏玉简拍下来群发给红颜们看',
        resultText: '云清洛秒回点赞，并托灵鹤送来一瓶清台护心丹！',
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
        resultText: '匣中竟藏着一枚蜃海流光佩，转手或送人都价值连城！',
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
