export interface ChapterDef {
  chapter: number;
  title: string;
  subtitle: string;
  targetRealm: string;
  goalSummary: string;
  requiredFlagsToAdvance: string[];
  minTurnToAdvance: number;
}

export const CHAPTERS: ChapterDef[] = [
  {
    chapter: 1,
    title: '第一幕 · 云崖问星',
    subtitle: '太素观星阁初入山门，星屑共鸣惊动三脉',
    targetRealm: '炼气初期 → 炼气圆满',
    goalSummary: '在观星台察觉自身星屑异象，结识沈砚秋、姜知微与客卿谢扶光，并在云崖小比中崭露头角。',
    requiredFlagsToAdvance: ['saw_astrolabe_anomaly'],
    minTurnToAdvance: 6,
  },
  {
    chapter: 2,
    title: '第二幕 · 雾海蜃楼',
    subtitle: '奉命出使沧溟海市，迷雾幻境揭开星仪密辛',
    targetRealm: '炼气圆满 → 筑基中期',
    goalSummary: '突破筑基，探访沧溟海市调查秘宝失窃，看清谢扶光立场并察觉姜知微灵脉暗伤真相。',
    requiredFlagsToAdvance: ['visited_mirage_market'],
    minTurnToAdvance: 14,
  },
  {
    chapter: 3,
    title: '第三幕 · 剑坪星变',
    subtitle: '星潮提前暴动，听雪剑魄反噬与红尘定情',
    targetRealm: '筑基中期 → 金丹初期',
    goalSummary: '于雨夜护持沈砚秋压制裂星剑煞，为姜知微寻得凝星露，并与谢扶光暗中筹谋反制长老。',
    requiredFlagsToAdvance: ['calmed_sword_demon'],
    minTurnToAdvance: 22,
  },
  {
    chapter: 4,
    title: '第四幕 · 问道红尘',
    subtitle: '星潮大潮日降临，三片星盘重聚太素星台',
    targetRealm: '金丹初期 → 元婴终章',
    goalSummary: '在太素星台直面蜃海大长老与宿命抉择，依据道心与红颜羁绊迎来属于你的终局。',
    requiredFlagsToAdvance: ['defeated_mirage_elder'],
    minTurnToAdvance: 30,
  },
];

export interface EndingDef {
  id: string;
  title: string;
  subtitle: string;
  epilogue: string;
}

export const ENDINGS: Record<string, EndingDef> = {
  ending_shen: {
    id: 'ending_shen',
    title: '剑影双栖 · 听雪长明',
    subtitle: '沈砚秋道侣结局',
    epilogue:
      '太素星盘重归宁静，听雪剑坪不再终年积雪难融。你替她分担了百年剑魄旧誓，从此云崖之上双剑并立，雨夜灯火长明，岁岁年年皆有人与她共听落雪。',
  },
  ending_jiang: {
    id: 'ending_jiang',
    title: '悬圃长生 · 星花漫野',
    subtitle: '姜知微道侣结局',
    epilogue:
      '借完整星盘灵辉与九转凝星露，姜知微残缺的灵脉终于彻底痊愈。百草悬圃重新开满漫山星花，她笑着递来一盏新焙凝星茶：“往后千年万里，试茶搭子可不许跑啦。”',
  },
  ending_xie: {
    id: 'ending_xie',
    title: '蜃海同舟 · 执扇江湖',
    subtitle: '谢扶光道侣结局',
    epilogue:
      '你与谢扶光联手掀翻了蜃楼长老的宿命棋局，重塑沧溟蜃楼新规。月下浮舟之上，她收起骨扇轻靠你肩头，眼波流转：“这九霄浮洲这么大，往后我们一起去看看？”',
  },
  ending_pei: {
    id: 'ending_pei',
    title: '熔炉双刃 · 烈酒红衣',
    subtitle: '裴疏影道侣结局',
    epilogue:
      '星盘灵辉重燃烬火锻庭百年炉火，裴疏影亲手为你与她铸成一对星铁双剑。她仰头饮尽一坛烈酒，红衣映火笑得肆意明媚：“以后九霄谁敢欺负你，先问过本小姐手里的重剑！”',
  },
  ending_yun: {
    id: 'ending_yun',
    title: '逆命星河 · 清洛长伴',
    subtitle: '云清洛道侣结局',
    epilogue:
      '你斩断了幽微斋的燃命死卦，牵着云清洛走出既定宿命。太素星台的漫天星辉下，她放下青铜星仪轻轻靠入你怀中，眉眼弯起温柔弧度：“从今往后，我不再问天命，只问你。”',
  },
  ending_ascension: {
    id: 'ending_ascension',
    title: '星海飞升 · 问道九霄',
    subtitle: '大道飞升结局',
    epilogue:
      '星潮大潮日，你以自身太素星脉重铸上古星盘，修为一日千里，引动九霄仙门洞开。群山同门与红尘故人仰望星河，唯余一段太素剑仙的传说流芳百世。',
  },
  ending_fallen: {
    id: 'ending_fallen',
    title: '星落尘归 · 寿尽坐化',
    subtitle: '红尘未尽结局',
    epilogue:
      '岁月如流，星轨几度轮回。纵然此世未能登临绝顶，太素星台的风雪与红尘故人的笑语仍长留天地之间。或许来世重逢，星轨再续前缘。',
  },
};
