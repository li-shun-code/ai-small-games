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
      '你刚穿越就敢在太素星台大阵前躺平摆大字，跟高冷执剑师姐硬刚“拒绝 996、贯彻劳动法”。沈砚秋面无表情地收起长剑，反手塞给你一把三米长的玄铁星辰扫帚：“既然你如此看重考勤与清闲，太素星台未来五十年的落叶、积雪与星尘，便由你一人全权负责——辰时上工、酉时下工，包吃包住，绝不加班。”',
    epilogue:
      '你在漫天星海下含泪开启了扫地僧生涯。五十年后，你凭借一手出神入化的星辰扫帚功扫平了所有来犯宵小，被修仙界尊称为“太素第一保洁大能”。',
    triggerHint: '第 0 步触发：选择当场躺平罢工',
  },
  be_pill_explosion: {
    id: 'be_pill_explosion',
    kind: 'be',
    title: '结局 · 炸炉喜提非洲人皮肤',
    subtitle: '爆笑翻车 BE #02',
    badge: '丹道爆破专家',
    featuredCharId: 'jiang_zhiwei',
    description:
      '你自信满满地把丹炉风门拧到最大档，结果青铜丹炉发出“轰隆”一声堪比化神渡劫的震天巨响！蘑菇云直冲百草悬圃云霄，把姜知微悉心培育三年的星露草全熏成了孜然烧烤味。',
    epilogue:
      '你顶着蓬松如鸡窝的爆炸头和纯黑肤色，被顾长风长老记大过罚去给三百亩药田挑水浇花三年。全宗门从此对你敬而远之，尊称你为“百草悬圃第一爆破鬼才”。',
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
      '你在云崖黑市把一百灵石的镇店秘宝硬生生砍到两块灵石，还要老板倒贴传送阵运费并附赠好评返现，彻底点燃了暗市掌柜与黑帆打手的怒火。',
    epilogue:
      '谢扶光在二楼雅间摇着骨扇笑得花枝乱颤、看热闹不嫌事大。你被醉仙楼扣下签了十年卖身契——每天洗三千只灵玉盘子，不过顺便靠一张能把死人说活的嘴，三年后竟混成了云崖夜市金牌招财大堂经理。',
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
      '面对杀气腾腾的百年赤炎九尾狐，你居然收起兵器，对着它的九条大尾巴输出了整整十分钟“毛鳞片修复、无硅油顺滑洗护与法式大波浪造型”。',
    epilogue:
      '极其爱美的九尾狐听得两眼放光，当场把你扛回青丘洞府签了百年合约！你再也没打过架，每天在迷雾竹林给妖族大佬做水疗顺毛，靠着“修仙界第一托尼老师”的手艺成了妖界最炙手可热的顶级红人。',
    triggerHint: '第 6 步触发：给九尾狐推销护发护理套餐翻车',
  },
  be_shura_collapse: {
    id: 'be_shura_collapse',
    kind: 'be',
    title: '结局 · 修罗场翻车：净身出户',
    subtitle: '爆笑翻车 BE #05',
    badge: '端水大师翻船',
    featuredCharId: 'pei_shuying',
    description:
      '面对同时堵门的红颜，你竟敢掏出“你们都是我的翅膀”这种现代作死语录强行端水！结果冰剑、重剑、折扇、藤蔓与血月魔焰在同一秒架上了你的脖子。',
    epilogue:
      '当晚你被几位仙子默契联手打包扔出了太素山门，连怀里的折叠屏玉简都被全员拉黑设置了免打扰。事实证明，修仙界真不能瞎端水。',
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
      '终局决战前，你居然敢把剑往地上一插，跟太古星渊苍龙推销“每日两小时现代脱口秀解闷 + 精准挠下巴服务”。',
    epilogue:
      '独自沉睡万年寂寞到快长蘑菇的苍龙居然真的舒服地眯起了龙眼，一爪把你捞上龙背带回九霄龙宫。从此你每天在龙巢讲段子兼职挠背——虽未飞升，却成了全修仙界最没人敢惹的真龙关系户。',
    triggerHint: '第 11 步触发：给太古苍龙挠下巴应聘铲屎官',
  },

  // ================= 9 个正式通关结局 + 2 个阵营隐藏结局 =================
  he_shen_yanqiu: {
    id: 'he_shen_yanqiu',
    kind: 'true',
    title: '雪落剑心 · 与沈砚秋共守九霄',
    subtitle: '沈砚秋专属真结局',
    badge: '听雪双剑',
    featuredCharId: 'shen_yanqiu',
    description:
      '星潮平息后的第一个冬夜，太素星盘重归宁静，听雪剑坪地底镇压百年的裂星剑魄彻底安息，常年积雪难融的古剑台旁竟悄悄开了几株红梅。石屋檐下，那盏暖黄长明灯在漫天飞雪中静静亮着。',
    epilogue:
      '沈砚秋披着你亲手画图纸、苏晚星加了恒温阵的雪白羽绒大氅，替你斟满一杯热桂花茶，清冷凤眸里盛满温柔笑意：“山下弟子又在传，说昔日冷面无情的代执剑如今学会偷懒晒太阳了——都怪你。不过……往后岁岁年年，有你在剑雪峰陪我听雪，甚好。”',
    triggerHint: '通关主线，且沈砚秋为最高好感道侣',
  },
  he_jiang_zhiwei: {
    id: 'he_jiang_zhiwei',
    kind: 'true',
    title: '百草烟火 · 与姜知微岁岁清欢',
    subtitle: '姜知微专属真结局',
    badge: '丹道神仙眷侣',
    featuredCharId: 'jiang_zhiwei',
    description:
      '借完整星盘灵辉与九转凝星露，姜知微残缺的灵脉彻底痊愈。百草悬圃重新开满漫山遍野的星光花海，你们在悬崖边合开的“九霄第一星露灵茶铺”每天排起御剑长龙，连太素真人都会偷偷来买一杯少糖珍珠灵茶。',
    epilogue:
      '夕阳西下，她系着沾满花香的小围裙，笑着递来一盏刚出炉的新品灵茶：“米其林三星炼丹师的最新力作！快尝尝看——往后千年万里，我的首席试茶搭子可不许跑掉啦！”',
    triggerHint: '通关主线，且姜知微为最高好感道侣',
  },
  he_xie_fuguang: {
    id: 'he_xie_fuguang',
    kind: 'true',
    title: '蜃海同舟 · 与谢扶光笑傲江湖',
    subtitle: '谢扶光专属真结局',
    badge: '九霄商业传奇',
    featuredCharId: 'xie_fuguang',
    description:
      '你与谢扶光联手掀翻了沧溟大长老与萧沉的宿命棋局，重塑沧溟蜃楼新规。在你的现代商业蓝图加持下，“云崖夜市 VIP 会员制”与“留影直播带货”火遍三千浮洲，你们成了名副其实的九霄商业传奇。',
    epilogue:
      '月下浮舟飘荡在无垠云海之上，谢扶光收起从不离身的玉骨折扇，慵懒地靠上你肩头，眼波流转：“小道友，这九霄浮洲的灵石归你管，你归姐姐管——这笔买卖，是不是比当年砍一刀划算多了？”',
    triggerHint: '通关主线，且谢扶光为最高好感道侣',
  },
  he_pei_shuying: {
    id: 'he_pei_shuying',
    kind: 'true',
    title: '烬火长燃 · 与裴疏影快意恩仇',
    subtitle: '裴疏影专属真结局',
    badge: '双剑镇星海',
    featuredCharId: 'pei_shuying',
    description:
      '玄冥蛟晶与星盘灵辉重燃了烬火锻庭熄灭多年的百年地火，裴烈更是逢人就夸你这个妹夫是天底下最够义气的铁哥们。裴疏影亲手为你和她铸成的“问道·红尘”七彩星铁双剑，成了四宗年轻剑修最眼红的绝世神兵。',
    epilogue:
      '赤炎锻魂殿外，她仰头饮尽一坛烈酒，红衣在晚风中猎猎翻飞，笑得明媚肆意：“走！听说东荒又出了几头不长眼的大妖，咱俩双剑合璧去给它们松松骨——以后九霄谁敢动我的人，先问过本小姐手里的重剑！”',
    triggerHint: '通关主线，且裴疏影为最高好感道侣',
  },
  he_yun_qingluo: {
    id: 'he_yun_qingluo',
    kind: 'true',
    title: '逆命双星 · 与云清洛共掌星轨',
    subtitle: '云清洛专属真结局',
    badge: '宿命破局者',
    featuredCharId: 'yun_qingluo',
    description:
      '你以异界无命变数之身彻底斩断了幽微斋的百年燃命死卦，牵着云清洛走出既定宿命。墨玄子带着幽微斋众长老俯首致歉，从此幽微斋再无献祭圣女之陋规。',
    epilogue:
      '太素星台的漫天银河之下，云清洛放下青铜星仪轻轻靠入你怀中，眉眼弯起前所未有的温柔弧度：“以前我总觉得天命浩大、人力渺小。遇见你之后我才明白——原来卦象里唯一的变数，就是为了让我握紧你的手，从此不再问天命，只问你。”',
    triggerHint: '通关主线，且云清洛为最高好感道侣',
  },
  he_murong_fei: {
    id: 'he_murong_fei',
    kind: 'true',
    title: '红尘入魔 · 与慕容绯共醉月夜',
    subtitle: '慕容绯专属真结局',
    badge: '正魔双绝',
    featuredCharId: 'murong_fei',
    description:
      '正道九霄星主与绯月魔宫少宫主携手平定星潮、镇压魔宫叛党，惊掉了四宗一众迂腐长老的下巴。可你浑不在意，照样牵着她的手大摇大摆逛遍云崖夜市，每次必买两串最脆最甜的桂花糖葫芦。',
    epilogue:
      '绯月大殿的血月露台上，慕容绯勾起你的下巴轻哼，眼尾朱砂泪痣在月光下美得惊心动魄：“听好了小道士，不管正道还是魔道，你都是本少主亲手盖过章的人——天道也休想从我手里抢走！”',
    triggerHint: '通关主线，且慕容绯为最高好感道侣',
  },
  he_su_wanxing: {
    id: 'he_su_wanxing',
    kind: 'true',
    title: '赛博飞升 · 与苏晚星重构天道',
    subtitle: '苏晚星专属真结局',
    badge: '天机架构师',
    featuredCharId: 'su_wanxing',
    description:
      '现代穿越程序员与修仙界首席机关架构师强强联手，彻底重构了太素星盘底层源码！如今全九霄浮洲连上了 5G 灵气物联网，传音玉简不仅 0 延迟视频通话，还能刷修仙热搜弹幕、一键预约炼丹炉。',
    epilogue:
      '终于彻底告别黑眼圈的苏晚星，捧着一杯 65 度的热灵茶幸福地靠在你肩头：“真好呀，系统稳定运行 365 天零宕机！有你在，以后修仙界再也不用半夜爬起来修天道 Bug 啦！”',
    triggerHint: '通关主线，且苏晚星为最高好感道侣',
  },
  he_tycoon: {
    id: 'he_tycoon',
    kind: 'he',
    title: '九霄首富 · 灵石堆里躺平飞升',
    subtitle: '隐藏财富结局',
    badge: '仙界马云',
    description:
      '你靠着现代商业头脑、92℃ 科学炼丹量产、云崖赌石与夜市会员制，攒下了令四大宗门眼红的天文数字灵石。渡化神天劫那天，你连剑都没拔，直接大手一挥砸出九百件极品一次性防御法宝硬抗九重天雷，喝着灵茶躺赢飞升！',
    epilogue:
      '九霄修仙史册从此多了一条令无数苦修大能道心崩溃的传说——“只要灵石够多，钞能力就是第一大道！”',
    triggerHint: '通关主线时未结契单一最高道侣且持有灵石 ≥ 900',
  },
  transmigrator_legend: {
    id: 'transmigrator_legend',
    kind: 'he',
    title: '问道红尘 · 异界穿越传奇',
    subtitle: '标准圆满结局',
    badge: '九霄星主',
    description:
      '从凌晨三点在写字楼改第 18 版 PPT 的社畜，到力战太古星渊苍龙、重铸百年星轨的九霄星主，你在修仙界活出了最潇洒、最热烈、也最无愧于心的一生。',
    epilogue:
      '腰间的折叠屏玉简依然叮咚作响，不断弹出红颜与挚友邀你喝酒、试茶、逛夜市的传音。云海翻涌，仙途漫漫，属于你的红尘传奇永不落幕！',
    triggerHint: '击败太古星渊苍龙，完成全部 12 幕主线',
  },
  he_capital_master: {
    id: 'he_capital_master',
    kind: 'he',
    title: '资本飞升 · 灵石买断天道',
    subtitle: '商盟阵营隐藏结局',
    badge: '九霄风投教父',
    featuredCharId: 'xie_fuguang',
    description:
      '你以权谋商战联合沧溟商盟买断九霄四宗产业，连外域妖王都被你的生态采购协议劝退。最终你与谢扶光联手将太素星盘挂牌上市，靠着灵石与资本彻底改写了修仙规则。',
    epilogue:
      '谢扶光摇着金算盘笑睨四海：“以后谁再敢提打打杀杀，先看看自己账上的灵石够不够付违约金吧！”',
    triggerHint: '权谋 ≥ 35 且灵石 ≥ 1200 通关主线',
  },
  he_feiyue_lord: {
    id: 'he_feiyue_lord',
    kind: 'he',
    title: '血月并肩 · 正魔共主',
    subtitle: '绯月阵营隐藏结局',
    badge: '正魔双栖传奇',
    featuredCharId: 'murong_fei',
    description:
      '你既是太素观星阁的传奇星主，又是绯月魔宫平叛功臣。在你的穿针引线下，正魔两道百年来头一次坐在一张茶桌上嗑瓜子聊战略，彻底终结了血月与星海的百年恩怨。',
    epilogue:
      '左手太素星印，右手血月少宫主，正道长老拿你没办法，魔道众人管你叫姑爷，横着走遍九霄浮洲！',
    triggerHint: '慕容绯好感 ≥ 75 且权谋+红尘 ≥ 45 通关主线',
  },
};

export const ENDING_LIST: EndingDef[] = Object.values(ENDING_CATALOG);
export const BE_ENDINGS: EndingDef[] = ENDING_LIST.filter((e) => e.kind === 'be');
export const FORMAL_ENDINGS: EndingDef[] = ENDING_LIST.filter((e) => e.kind !== 'be');
