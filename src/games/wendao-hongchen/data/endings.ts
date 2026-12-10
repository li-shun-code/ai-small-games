import type { CharacterId } from '../types';

export interface EndingDef {
  id: string;
  kind: 'be' | 'he' | 'true';
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  epilogue: string;
  featuredCharId?: CharacterId;
  triggerHint: string;
}

export const ENDING_CATALOG: Record<string, EndingDef> = {
  // ================= 6 个爆笑翻车短结局（BE，支持一键从故事线重选） =================
  be_broom_50_years: {
    id: 'be_broom_50_years',
    kind: 'be',
    title: '结局 · 外门扫地五十年',
    subtitle: '爆笑翻车 BE #01',
    badge: '职场整顿失败',
    featuredCharId: 'shen_yanqiu',
    description:
      '你刚穿越就敢跟高冷执剑师姐谈“加班双倍灵石”和“劳动法”，沈砚秋面无表情地收起长剑，反手塞给你一把三米长的星辰扫帚。',
    epilogue:
      '“既然你如此看重考勤，那太素星台未来五十年的落叶与星尘，便由你全权负责——包吃包住，绝不加班。”你在漫天星海下含泪开启了扫地僧生涯。',
    triggerHint: '第 1 幕触发：刚入职就跟沈砚秋硬刚加班费',
  },
  be_pill_explosion: {
    id: 'be_pill_explosion',
    kind: 'be',
    title: '结局 · 炸炉喜提非洲人皮肤',
    subtitle: '爆笑翻车 BE #02',
    badge: '丹道爆破专家',
    featuredCharId: 'jiang_zhiwei',
    description:
      '你自信满满地把灵火拧到最大档，结果青铜丹炉发出“轰隆”一声巨响，蘑菇云直冲百草悬圃云霄，把姜知微种了三年的星露草全熏成了孜然味。',
    epilogue:
      '你顶着爆炸头和纯黑肤色被记大过罚去给药田浇水三年，全宗门从此尊称你为“百草悬圃第一爆破鬼才”。',
    triggerHint: '炼丹控火连续失误炸炉，或在药园强行开大火',
  },
  be_market_dishwasher: {
    id: 'be_market_dishwasher',
    kind: 'be',
    title: '结局 · 云崖夜市刷盘抵债',
    subtitle: '爆笑翻车 BE #03',
    badge: '砍价砍到大动脉',
    featuredCharId: 'xie_fuguang',
    description:
      '你在云崖黑市把一百灵石的秘宝硬生生砍到两块灵石还要老板倒贴运费，彻底激怒了暗市掌柜与黑帆打手。',
    epilogue:
      '谢扶光笑着摇扇看热闹不嫌事大，你被醉仙楼扣下签了十年卖身契——每天洗三千只灵玉盘子，顺便靠嘴炮成了夜市金牌招财小二。',
    triggerHint: '云崖夜市话术博弈彻底谈崩，或砍价过火翻车',
  },
  be_fox_hairdresser: {
    id: 'be_fox_hairdresser',
    kind: 'be',
    title: '结局 · 九尾狐御用托尼老师',
    subtitle: '爆笑翻车 BE #04',
    badge: '美发跨界大师',
    featuredCharId: 'jiang_zhiwei',
    description:
      '你对着赤炎九尾狐的九条蓬松大尾巴输出了整整十分钟“毛鳞片修复与精油护理”专业知识，九尾狐听得两眼放光，直接把你扛回了狐妖洞府！',
    epilogue:
      '你再也没打过架，每天在迷雾竹林给九尾狐做水疗顺毛，靠着“修仙界第一托尼老师”的手艺混成了妖界顶级红人。',
    triggerHint: '第 7 幕触发：给九尾狐推销护发护理套餐翻车',
  },
  be_shura_collapse: {
    id: 'be_shura_collapse',
    kind: 'be',
    title: '结局 · 修罗场翻车：净身出户',
    subtitle: '爆笑翻车 BE #05',
    badge: '端水大师翻船',
    featuredCharId: 'pei_shuying',
    description:
      '面对两位同时堵门的红颜，你试图用“你们都是我的翅膀”这种现代渣男语录强行端水，结果冰剑与重剑同时架在了你的脖子上。',
    epilogue:
      '当晚你被两位仙子默契联手打包扔出了太素山门，连折叠屏玉简都被设置了免打扰。事实证明，修仙界真不能瞎端水。',
    triggerHint: '修罗场突发事件中强行脚踏两条船翻车',
  },
  be_dragon_pet: {
    id: 'be_dragon_pet',
    kind: 'be',
    title: '结局 · 太古苍龙御用挠背官',
    subtitle: '爆笑翻车 BE #06',
    badge: '真龙指定铲屎官',
    featuredCharId: 'yun_qingluo',
    description:
      '终局决战前，你居然敢找太古星渊苍龙讨要龙鳞当纪念品，还顺手夸它鳞片反光像镶钻，苍龙一爪子把你拎进了九霄龙巢。',
    epilogue:
      '苍龙发现你手法奇特、唠嗑解闷，干脆免了你的试炼，留你在星渊天天给它讲现代段子兼职挠背——虽未飞升，却成了全修仙界最没人敢惹的龙宫关系户。',
    triggerHint: '第 12 幕触发：跟太古苍龙谈纪念品交易过火',
  },

  // ================= 9 个正式通关结局（TE / HE） =================
  he_shen_yanqiu: {
    id: 'he_shen_yanqiu',
    kind: 'true',
    title: '雪落剑心 · 与沈砚秋共守九霄',
    subtitle: '沈砚秋专属真结局',
    badge: '听雪双剑',
    featuredCharId: 'shen_yanqiu',
    description: '你与高冷执剑师姐沈砚秋结为山海道侣，双剑合璧镇压星潮，从此剑雪峰再无寒夜。',
    epilogue: '外人眼中冰冷不可近的代执剑，如今会在雪夜默默为你留一盏暖灯，嘴上嫌你话多，却把最温柔的剑意都留给了你。',
    triggerHint: '通关主线，且沈砚秋为最高好感道侣',
  },
  he_jiang_zhiwei: {
    id: 'he_jiang_zhiwei',
    kind: 'true',
    title: '百草烟火 · 与姜知微岁岁清欢',
    subtitle: '姜知微专属真结局',
    badge: '丹道神仙眷侣',
    featuredCharId: 'jiang_zhiwei',
    description: '你用现代科学控温法助姜知微补全灵脉，两人在百草悬圃开起了全九霄最火的“星露灵茶铺”。',
    epilogue: '别人忙着打打杀杀抢机缘，你们每天在花海里研发新口味灵茶与极品仙丹，笑声洒满九霄浮洲。',
    triggerHint: '通关主线，且姜知微为最高好感道侣',
  },
  he_xie_fuguang: {
    id: 'he_xie_fuguang',
    kind: 'true',
    title: '蜃海同舟 · 与谢扶光笑傲江湖',
    subtitle: '谢扶光专属真结局',
    badge: '九霄商业传奇',
    featuredCharId: 'xie_fuguang',
    description: '你粉碎沧溟蜃楼长老阴谋救下谢扶光，两人联手把“云崖夜市会员制”开遍三千浮洲。',
    epilogue: '谢扶光轻摇折扇笑睨着你：“小道友，这九霄灵石归你，你归姐姐，这笔买卖很划算吧？”',
    triggerHint: '通关主线，且谢扶光为最高好感道侣',
  },
  he_pei_shuying: {
    id: 'he_pei_shuying',
    kind: 'true',
    title: '烬火长燃 · 与裴疏影快意恩仇',
    subtitle: '裴疏影专属真结局',
    badge: '双剑镇星海',
    featuredCharId: 'pei_shuying',
    description: '你助烬火锻庭重燃百年星炉，与飒爽大小姐裴疏影并肩屠龙，威名震动四海。',
    epilogue: '她大笑着把酒坛塞进你怀里，红衣猎猎：“以后谁敢动我的人，先问过我这把装了星光阵纹的重剑！”',
    triggerHint: '通关主线，且裴疏影为最高好感道侣',
  },
  he_yun_qingluo: {
    id: 'he_yun_qingluo',
    kind: 'true',
    title: '逆命双星 · 与云清洛共掌星轨',
    subtitle: '云清洛专属真结局',
    badge: '宿命破局者',
    featuredCharId: 'yun_qingluo',
    description: '你打破幽微斋百年死卦，牵着云清洛的手走出既定命运，共同执掌太素星盘。',
    epilogue: '漫天星河在她眼中倒映，她轻声笑道：“原来卦象里唯一的变数，就是为了让我遇见你。”',
    triggerHint: '通关主线，且云清洛为最高好感道侣',
  },
  he_murong_fei: {
    id: 'he_murong_fei',
    kind: 'true',
    title: '红尘入魔 · 与慕容绯共醉月夜',
    subtitle: '慕容绯专属真结局',
    badge: '正魔双绝',
    featuredCharId: 'murong_fei',
    description: '正道天骄与魔宫少主携手破局，惊呆四宗长老，你却笑着说“什么正魔，开心最重要”。',
    epilogue: '慕容绯勾起你的下巴轻哼：“本少主看上的人，天道也休想抢走。”',
    triggerHint: '通关主线，且慕容绯为最高好感道侣',
  },
  he_su_wanxing: {
    id: 'he_su_wanxing',
    kind: 'true',
    title: '赛博飞升 · 与苏晚星重构天道',
    subtitle: '苏晚星专属真结局',
    badge: '天机架构师',
    featuredCharId: 'su_wanxing',
    description: '穿越社畜与修仙界“机关程序员”强强联手，把太素星盘升级成了全九霄 5G 灵气物联网。',
    epilogue: '苏晚星终于消了黑眼圈，靠在你肩头感慨：“有你在，以后修仙界再也不用半夜修天道 Bug 了。”',
    triggerHint: '通关主线，且苏晚星为最高好感道侣',
  },
  he_tycoon: {
    id: 'he_tycoon',
    kind: 'he',
    title: '九霄首富 · 灵石堆里躺平飞升',
    subtitle: '隐藏财富结局',
    badge: '仙界马云',
    description: '你靠着现代商业头脑、炼丹控温量产与夜市砍价绝学，攒下了令四大宗门眼红的天文灵石。',
    epilogue: '渡劫那天你直接砸出九百件极品护身法宝硬抗天雷，轻松躺赢飞升，留下“钞能力才是第一大道”的传说。',
    triggerHint: '通关主线时持有灵石 ≥ 900',
  },
  transmigrator_legend: {
    id: 'transmigrator_legend',
    kind: 'he',
    title: '问道红尘 · 异界穿越传奇',
    subtitle: '标准圆满结局',
    badge: '九霄星主',
    description: '从凌晨三点改 PPT 的社畜到力战太古苍龙的太素星主，你在修仙界活出了最潇洒的一生。',
    epilogue: '折叠屏玉简依然叮咚作响，九霄浮洲的红颜与同门都在等你开启下一段奇遇。',
    triggerHint: '击败太古星渊苍龙，完成全部 12 幕主线',
  },
};

export const ENDING_LIST: EndingDef[] = Object.values(ENDING_CATALOG);
export const BE_ENDINGS: EndingDef[] = ENDING_LIST.filter((e) => e.kind === 'be');
export const FORMAL_ENDINGS: EndingDef[] = ENDING_LIST.filter((e) => e.kind !== 'be');
