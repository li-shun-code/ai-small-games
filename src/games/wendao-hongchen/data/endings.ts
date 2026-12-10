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
  // ================= 古风岔路短结局（BE，支持回溯重选） =================
  be_broom_50_years: {
    id: 'be_broom_50_years',
    kind: 'be',
    title: '结局 · 星台扫雪五十载',
    subtitle: '岔路短结局 #01',
    badge: '清闲扫地僧',
    featuredCharId: 'shen_yanqiu',
    description:
      '你初入山门便在太素星台大阵前倦怠怠工，面对清冷严苛的代执剑沈砚秋仍拒不修行。沈砚秋面无表情地收起长剑，反手递来一柄玄铁星辰扫帚：“既然无心大道，太素星台未来五十年的落叶、积雪与星尘，便交由你一人打扫。”',
    epilogue:
      '你在漫天星海下日复一日扫雪悟道。五十年后，你竟凭一手返璞归真的扫帚剑意震退来犯宵小，被山下弟子奉为“太素扫雪奇人”。',
    triggerHint: '序幕怠惰拒修或触犯门规',
  },
  be_pill_explosion: {
    id: 'be_pill_explosion',
    kind: 'be',
    title: '结局 · 炸炉熏黑百草圃',
    subtitle: '岔路短结局 #02',
    badge: '丹炉煞星',
    featuredCharId: 'jiang_zhiwei',
    description:
      '你急于求成，将丹炉地火猛催至极盛，结果青铜丹炉轰然炸裂！滚滚黑烟直冲百草悬圃云霄，把姜知微悉心培育三年的星露草熏得焦黑一片。',
    epilogue:
      '你顶着焦黑脸庞被顾长风执事罚去给三百亩药田挑水浇花三年。全宗丹师从此见你便护紧丹炉，生怕你再靠近半步。',
    triggerHint: '炼丹控火连续失误炸炉',
  },
  be_market_dishwasher: {
    id: 'be_market_dishwasher',
    kind: 'be',
    title: '结局 · 云崖酒楼涤盏十年',
    subtitle: '岔路短结局 #03',
    badge: '赊账落难',
    featuredCharId: 'xie_fuguang',
    description:
      '你在云崖黑市强压百枚灵石的秘宝价码，言语傲慢激怒了暗市掌柜与黑帆打手，最终赔不起损毁的灵玉器皿，被扣在醉仙楼签下十年长契。',
    epilogue:
      '谢扶光在二楼雅间摇着骨扇轻笑观望。你日日涤洗灵玉酒盏，倒也在三教九流往来间听遍江湖秘闻，三年后竟混成了云崖酒楼的大掌柜。',
    triggerHint: '云崖夜市博弈彻底谈崩',
  },
  be_fox_hairdresser: {
    id: 'be_fox_hairdresser',
    kind: 'be',
    title: '结局 · 青丘狐洞梳尾人',
    subtitle: '岔路短结局 #04',
    badge: '妖界奇缘',
    featuredCharId: 'jiang_zhiwei',
    description:
      '面对杀气腾腾的百年赤炎九尾狐，你灵机一动以百草灵露为饵替它梳理打结的尾毛，竟令爱美成痴的妖狐大悦。',
    epilogue:
      '九尾狐当场将你掳回青丘洞府签下百年契约，从此你日日在迷雾竹林调配灵露替妖族诸王养护皮毛，虽未飞升，却成了妖界无人敢动的座上宾。',
    triggerHint: '迷雾竹林以灵露讨好九尾狐翻车',
  },
  be_shura_collapse: {
    id: 'be_shura_collapse',
    kind: 'be',
    title: '结局 · 红颜翻脸：逐出山门',
    subtitle: '岔路短结局 #05',
    badge: '情债难偿',
    featuredCharId: 'pei_shuying',
    description:
      '面对同时找上门来的数位红颜，你竟试图巧言敷衍、两头讨好。刹那间，寒雪剑光、赤炎重剑、象牙骨扇与绯月魔焰齐齐横在了你的咽喉之前。',
    epilogue:
      '当夜你被诸位仙子联手扔出了太素山门，连洞府禁制都被悉数收回。事实证明，红尘情债终究躲不过。',
    triggerHint: '修罗场风波中强行敷衍翻车',
  },
  be_dragon_pet: {
    id: 'be_dragon_pet',
    kind: 'be',
    title: '结局 · 星渊苍龙伴驾客',
    subtitle: '岔路短结局 #06',
    badge: '真龙旧友',
    featuredCharId: 'yun_qingluo',
    description:
      '终局试炼前，你竟收剑入鞘，与枯守万载的太古星渊苍龙对坐饮酒、细说红尘百态与四宗奇闻。',
    epilogue:
      '寂寞万年的苍龙竟被你说动了兴致，龙爪一挥将你邀入九霄龙宫长住听书。从此你成了真龙座前第一闲客，四宗老祖见你皆须退避三舍。',
    triggerHint: '终局苍龙试炼选择弃剑说书',
  },

  // ================= 正式通关真结局与阵营结局 =================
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
      '沈砚秋披着你亲手寻暖玉丝织就的雪白灵裘，替你斟满一杯热桂花茶，清冷凤眸里盛满温柔笑意：“山下弟子又在传，说昔日冷面无情的代执剑如今也学会偷闲赏雪了。往后岁岁年年，有你在剑雪峰相伴，甚好。”',
    triggerHint: '通关主线，且沈砚秋为最高好感道侣',
  },
  he_jiang_zhiwei: {
    id: 'he_jiang_zhiwei',
    kind: 'true',
    title: '百草烟火 · 与姜知微岁岁清欢',
    subtitle: '姜知微专属真结局',
    badge: '丹道眷侣',
    featuredCharId: 'jiang_zhiwei',
    description:
      '借完整星盘灵辉与九转凝星露，姜知微残缺的灵脉彻底痊愈。百草悬圃重新开满漫山遍野的星光花海，你们在悬崖边合开的“凝星灵茶轩”日日门庭若市，连太素真人都会偶来讨一盏清茶。',
    epilogue:
      '夕阳西下，她系着沾满药香的杏黄素裙，笑着递来一盏新焙灵茶：“快尝尝看！往后千年万里，我的首席试茶之人可不许跑掉啦！”',
    triggerHint: '通关主线，且姜知微为最高好感道侣',
  },
  he_xie_fuguang: {
    id: 'he_xie_fuguang',
    kind: 'true',
    title: '蜃海同舟 · 与谢扶光笑傲江湖',
    subtitle: '谢扶光专属真结局',
    badge: '沧溟商主',
    featuredCharId: 'xie_fuguang',
    description:
      '你与谢扶光联手掀翻了沧溟大长老与萧沉的宿命棋局，重塑沧溟蜃楼新规。海市商盟四海通衢，三千浮洲灵舟往来不绝，你们成了名动九霄的商道传奇。',
    epilogue:
      '月下浮舟飘荡在无垠云海之上，谢扶光收起从不离身的玉骨折扇，慵懒地靠上你肩头，眼波流转：“小道友，这九霄浮洲的灵石归你管，你归姐姐管——这笔买卖，可是最划算不过了。”',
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
      '玄冥蛟晶与星盘灵辉重燃了烬火锻庭熄灭多年的百年地火，裴烈更是逢人便夸你够义气。裴疏影亲手为你和她铸成的“问道·红尘”星铁双剑，成了四宗年轻剑修最仰慕的绝世神兵。',
    epilogue:
      '赤炎锻魂殿外，她仰头饮尽一坛烈酒，红衣在晚风中猎猎翻飞，笑得明媚肆意：“走！听说东荒又出了几头不长眼的大妖，咱俩双剑合璧去给它们松松骨！”',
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
      '你以星盘变数之身彻底斩断了幽微斋的百年燃命死卦，牵着云清洛走出既定宿命。幽微斋众长老俯首致歉，从此再无献祭圣女之陋规。',
    epilogue:
      '太素星台的漫天银河之下，云清洛放下青铜星仪轻轻靠入你怀中，眉眼弯起温柔弧度：“遇见你之后我才明白——原来卦象里唯一的变数，就是为了让我握紧你的手，从此不再问天命，只问你。”',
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
      '正道九霄星主与绯月魔宫少宫主携手平定星潮、镇压魔宫叛党，震动四宗长老。可你浑不在意，照样牵着她的手大摇大摆逛遍云崖夜市，每次必买两串最脆最甜的桂花糖葫芦。',
    epilogue:
      '绯月大殿的血月露台上，慕容绯勾起你的下巴轻哼，眼尾朱砂泪痣在月光下美得惊心动魄：“听好了小道士，不管正道还是魔道，你都是本少主亲手盖过血月印章的人——天道也休想抢走！”',
    triggerHint: '通关主线，且慕容绯为最高好感道侣',
  },
  he_su_wanxing: {
    id: 'he_su_wanxing',
    kind: 'true',
    title: '天机星网 · 与苏晚星重铸灵枢',
    subtitle: '苏晚星专属真结局',
    badge: '天机宗师',
    featuredCharId: 'su_wanxing',
    description:
      '你与天机器阁首席阵师苏晚星强强联手，彻底重构了太素星盘底层阵纹！九霄浮洲灵脉从此畅通无阻，各大宗门聚灵大阵皆以你们所创星枢为尊。',
    epilogue:
      '终于卸下重担的苏晚星，捧着一盏温热灵茶靠在你肩头轻笑：“真好呀，星枢大阵安稳运转一整年零差错！往后闲暇时日，就陪我一起游历山海、画尽天下奇阵吧！”',
    triggerHint: '通关主线，且苏晚星为最高好感道侣',
  },
  he_tycoon: {
    id: 'he_tycoon',
    kind: 'he',
    title: '九霄巨富 · 灵石铺就通天路',
    subtitle: '隐藏财富结局',
    badge: '浮洲巨贾',
    description:
      '你凭精准丹道、云崖赌石与海市奇货积累了令四大宗门咋舌的海量灵石。渡化神天劫那日，你袖袍一挥祭出百件极品护身灵宝硬抗九重天雷，从容饮茶飞升！',
    epilogue:
      '九霄修仙史册从此多了一条令无数苦修大能叹服的传说——“财侣法地，灵石通天！”',
    triggerHint: '通关主线时未结契单一最高道侣且持有灵石 ≥ 900',
  },
  transmigrator_legend: {
    id: 'transmigrator_legend',
    kind: 'he',
    title: '问道红尘 · 九霄星主传奇',
    subtitle: '标准圆满结局',
    badge: '九霄星主',
    description:
      '从经脉暗伤、身怀残缺伪灵根的外门微末弟子，到奇遇改命、力战太古星渊苍龙、重铸百年星轨的九霄星主，你在红尘仙途活出了最肆意、最无愧于心的一生。',
    epilogue:
      '云海翻涌，仙途漫漫，红颜知己与同袍挚友皆在身侧。属于你的问道传奇，永不落幕！',
    triggerHint: '击败太古星渊苍龙，完成全部 12 幕主线',
  },
  he_capital_master: {
    id: 'he_capital_master',
    kind: 'he',
    title: '商道通天 · 沧溟共主',
    subtitle: '商盟阵营隐藏结局',
    badge: '九霄大商主',
    featuredCharId: 'xie_fuguang',
    description:
      '你以权谋与信义联合沧溟商盟贯通九霄四宗灵脉商路，连外域大妖都愿签下通商盟约。最终你与谢扶光联手定鼎沧溟新规，以灵石与契约重塑九霄秩序。',
    epilogue:
      '谢扶光轻拨金算盘笑睨四海：“往后谁再敢轻言刀兵，先问问九霄商盟答不答应！”',
    triggerHint: '机变 ≥ 35 且灵石 ≥ 1200 通关主线',
  },
  he_feiyue_lord: {
    id: 'he_feiyue_lord',
    kind: 'he',
    title: '血月并肩 · 正魔共主',
    subtitle: '魔道阵营隐藏结局',
    badge: '正魔双栖传奇',
    featuredCharId: 'murong_fei',
    description:
      '你既是太素观星阁的传奇星主，又是绯月魔宫平叛功臣，更得魔道诸位强援倾心相助。在你的斡旋之下，正魔两道百年来头一次共定星海盟约，终结了血月与星台的百年恩怨。',
    epilogue:
      '左手太素星印，右手血月魔令，正道长老敬你三分，魔道诸殿尊你为客卿之首，纵横九霄再无拘束！',
    triggerHint: '慕容绯等魔道红颜好感 ≥ 75 且机变+痴情 ≥ 45 通关主线',
  },
};

export const ENDING_LIST: EndingDef[] = Object.values(ENDING_CATALOG);
export const BE_ENDINGS: EndingDef[] = ENDING_LIST.filter((e) => e.kind === 'be');
export const FORMAL_ENDINGS: EndingDef[] = ENDING_LIST.filter((e) => e.kind !== 'be');
