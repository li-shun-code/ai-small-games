import type { StoryEventDef } from '../types';

/**
 * 声明式可扩展剧情事件池：
 * 后续新增章节、奇遇、红颜支线或仇敌伏击，只需在此数组追加对象即可自动被 EventDirector 调度。
 */
export const STORY_EVENTS: StoryEventDef[] = [
  // ================= 第一幕：云崖问星 =================
  {
    id: 'act1_astrolabe_anomaly',
    type: 'main',
    chapter: 1,
    title: '观星台夜异',
    location: '太素星台',
    characterId: 'shen_yanqiu',
    priority: 100,
    repeatable: false,
    conditions: { minTurn: 1, forbiddenFlags: ['saw_astrolabe_anomaly'] },
    directorBrief:
      '观星大典前夜，主角在太素星台值守时体内童年误触的星屑突然与古星盘共鸣，引动一阵星辉涟漪。听雪剑坪代执剑沈砚秋闻声踏雪而来，警觉询问主角来历，同时察觉地底剑阵微震。玩家回答可决定沈砚秋对主角是戒备还是暗生好奇。',
    offlineNarrative:
      '亥时三刻，云海翻涌。太素星台中央那座沉寂百年的残缺星盘忽然发出一声清越嗡鸣，几缕银白星辉竟穿过夜雾，直直没入你的掌心。脚步声踏碎薄雪，月白剑袍的沈砚秋按剑而立，清冷眸光落在你微颤的指尖：“子夜禁入星台。你方才……引动了星盘共鸣？”',
    offlineChoices: [
      '坦诚相告童年误触星屑的往事，请师姐查验',
      '故作镇定行礼，只称偶感星潮灵气异动',
      '反问师姐为何深夜佩剑巡查星台',
    ],
    onTriggerFlags: { saw_astrolabe_anomaly: true },
    factToRecord: '主角在太素星台意外引动残缺星盘共鸣，被沈砚秋当场撞见',
  },
  {
    id: 'act1_zhiwei_herb_tea',
    type: 'romance',
    chapter: 1,
    title: '悬圃灵泉试茶',
    location: '百草悬圃',
    characterId: 'jiang_zhiwei',
    priority: 85,
    repeatable: false,
    conditions: { minTurn: 2, forbiddenFlags: ['met_zhiwei_tea'] },
    directorBrief:
      '百草悬圃晨雾氤氲，姜知微正蹲在药田边照料一株微弱发光的「凝星草」，见主角路过便狡黠一笑，拉主角试喝她新焙的凝星茶。细心观察会发现她袖口沾着止痛药粉、指尖微凉（埋下灵脉残缺伏笔）。',
    offlineNarrative:
      '百草悬圃的晨光穿过松枝，洒在杏黄裙裾上。姜知微端着一盏氤氲星气的青瓷茶笑盈盈凑过来：“来得正好！我新焙的凝星茶缺个胆大的试茶搭子——放心，最多只会让你打半个时辰的星光嗝！”递茶瞬间，你却隐约察觉她指尖凉得异于常人。',
    offlineChoices: [
      '笑着接过一饮而尽，顺口关切她指尖为何如此冰凉',
      '打趣问她这茶有没有放奇怪的毒草，逗她炸毛',
      '帮她一起修剪旁边的凝星草，夸赞她照料得极好',
    ],
    onTriggerFlags: { met_zhiwei_tea: true },
    factToRecord: '在百草悬圃与姜知微结为试茶搭子，隐约察觉她指尖寒凉的异样',
  },
  {
    id: 'act1_night_market_xie',
    type: 'main',
    chapter: 1,
    title: '云崖夜市 · 执扇客卿',
    location: '云崖夜市',
    characterId: 'xie_fuguang',
    priority: 82,
    repeatable: false,
    conditions: { minTurn: 3, forbiddenFlags: ['met_xie_fuguang'] },
    directorBrief:
      '云崖夜市灯火如昼，主角在九娘摊位前偶遇身披绛紫云纱的沧溟蜃楼客卿谢扶光。她一眼看穿主角身上残留的星盘气息，以骨扇轻点茶案，笑吟吟试探主角愿不愿做一笔“只赚不赔”的交易。',
    offlineNarrative:
      '夜市灯笼在晚风里轻轻摇曳，九娘的奇珍摊前忽然飘来一缕清冽的沉水香。紫衣女子以象牙骨扇半掩朱唇，凤眼微挑打量着你：“太素观星阁的新人？身上竟沾着星台最深处的星辉味道……小道友，有没有兴趣与沧溟蜃楼交个朋友？”',
    offlineChoices: [
      '不动声色反问她的来历，试探她对星盘的意图',
      '大方拱手称赞姑娘风采，笑问这笔“交情”怎么算',
      '警惕后退半步，言明观星阁门人不涉外宗密事',
    ],
    onTriggerFlags: { met_xie_fuguang: true },
    factToRecord: '在云崖夜市初逢沧溟蜃楼少主谢扶光，对方敏锐察觉主角身上的星辉气息',
  },
  {
    id: 'act1_cliff_wolf_combat',
    type: 'combat',
    chapter: 1,
    title: '星潮惊兽 · 悬圃夜警',
    location: '百草悬圃',
    characterId: 'jiang_zhiwei',
    priority: 80,
    repeatable: false,
    conditions: { minTurn: 4, forbiddenFlags: ['defeated_cliff_wolf'] },
    directorBrief:
      '星潮微澜导致外围两头星煞妖狼闯入百草悬圃边缘，姜知微正护着珍贵的凝星草幼苗。触发阴阳师式回合制战斗，主角挺身而出并可携已结识的伙伴共同退敌。',
    offlineNarrative:
      '夜幕低垂，百草悬圃外围忽然传来刺耳狼嚎！两头眼泛寒芒的星煞妖狼撞破竹篱，直扑姜知微身后的凝星药圃。她咬唇护住幼苗回头望你：“当心，它们受星潮影响躁动不堪！”',
    offlineChoices: ['拔剑迎敌，护住姜知微与药圃！（进入战斗）'],
    combatEncounterId: 'cliff_wolf',
  },
  {
    id: 'act1_cloud_trial',
    type: 'combat',
    chapter: 1,
    title: '云崖小比 · 剑坪锋芒',
    location: '听雪剑坪',
    characterId: 'lu_hanzhou',
    priority: 78,
    repeatable: false,
    conditions: { minTurn: 5, requiredFlags: ['saw_astrolabe_anomaly'], forbiddenFlags: ['won_cloud_trial'] },
    directorBrief:
      '太素观星阁季度小比在听雪剑坪举行。内门天骄陆寒舟因见沈砚秋对你另眼相看，心生不服，当众执剑邀战。沈砚秋与顾长风皆在台下观战，胜负将直接奠定主角在宗门内的地位。',
    offlineNarrative:
      '听雪剑坪钟声三响，内门天骄陆寒舟越众而出，剑尖遥指于你，眉宇间满是孤傲：“听闻你近日频频出入星台与剑坪？既入太素门墙，便以剑说话——可敢接我三招？”台下沈砚秋神色沉静，目光却悄然落在你身上。',
    offlineChoices: ['欣然应战，以实力令剑坪信服！（进入战斗）'],
    combatEncounterId: 'duel_lu_hanzhou',
  },

  // ================= 第二幕：雾海蜃楼 =================
  {
    id: 'act2_mirage_arrival',
    type: 'main',
    chapter: 2,
    title: '出使沧溟海市',
    location: '沧溟海市',
    characterId: 'xie_fuguang',
    priority: 95,
    repeatable: false,
    conditions: { minTurn: 7, forbiddenFlags: ['visited_mirage_market'] },
    directorBrief:
      '顾长风派主角护送一批灵草前往沧溟海市交换护阵星砂。刚踏入浮空海市便听闻「蜃海星仪」失窃风波，暗市掌柜九娘暗中传递风声，谢扶光邀主角入画舫密谈。',
    offlineNarrative:
      '灵舟穿过十里海雾，一座倒映在月海之上的浮空楼阁赫然显现——正是沧溟海市。码头灯影重重，九娘压低斗笠迎上前来：“小道友来得不巧，昨夜蜃楼秘宝失窃，各路劫修都盯着太素观星阁的货呢。不过……谢少主正在水榭等你。”',
    offlineChoices: [
      '先赴水榭见谢扶光，弄清海市暗流背后的真相',
      '先向九娘花灵石买一份暗市情报，做到心中有数',
      '稳守灵舟灵材，暗中观察四周埋伏的眼线',
    ],
    onTriggerFlags: { visited_mirage_market: true },
    factToRecord: '主角奉命抵达沧溟海市，卷入蜃海星仪失窃风波',
  },
  {
    id: 'act2_mirage_ambush',
    type: 'combat',
    chapter: 2,
    title: '雾海暗巷 · 劫修截杀',
    location: '沧溟海市',
    characterId: 'xie_fuguang',
    priority: 88,
    repeatable: false,
    conditions: { minTurn: 9, requiredFlags: ['visited_mirage_market'], forbiddenFlags: ['cleared_mirage_ambush'] },
    directorBrief:
      '探查星仪线索途中，一伙受人指使的黑帆劫修在海市暗巷合围主角与谢扶光。击退劫修后，谢扶光终于吐露自己察觉蜃楼长老欲以她为祭的隐忧。',
    offlineNarrative:
      '海雾骤浓，青石暗巷前后灯火齐灭！数道黑影自屋檐扑落，刀光封死退路。谢扶光轻展骨扇退至你身侧，眼底难得收起几分戏谑：“看来长老们比我想的更心急呢……小道友，这回咱俩得背靠背了。”',
    offlineChoices: ['与谢扶光并肩迎敌，杀出重围！（进入战斗）'],
    combatEncounterId: 'mirage_raiders',
  },
  {
    id: 'act2_zhiwei_secret',
    type: 'romance',
    chapter: 2,
    title: '月下药庐 · 灵脉真相',
    location: '百草悬圃',
    characterId: 'jiang_zhiwei',
    priority: 86,
    repeatable: false,
    conditions: { minTurn: 10, minRelation: { jiang_zhiwei: 35 }, forbiddenFlags: ['knew_zhiwei_secret'] },
    directorBrief:
      '深夜路过百草悬圃药庐，见姜知微因灵脉星煞发作独自强忍剧痛，却仍急着收起药碗怕主角担心。主角得知她天生灵脉残缺、需「九转凝星露」方能根治的真相，感情大幅升温。',
    offlineNarrative:
      '子夜药庐灯火微弱，你推门时正撞见姜知微蜷在案前轻颤，唇色发白，打翻的瓷碗旁散落着未燃尽的凝星草。她慌忙藏起发抖的手，强扯出笑意：“哎呀，你怎么大半夜跑来……我只是试药呛着了，没事的。”',
    offlineChoices: [
      '轻轻握住她冰凉的手，渡入温和灵力，温柔逼她讲出实话',
      '不再追问让她为难，默默替她重新煎药并守到天亮',
      '发誓无论天涯海角，定替她寻来九转凝星露根治灵脉',
    ],
    onTriggerFlags: { knew_zhiwei_secret: true },
    factToRecord: '主角得知姜知微天生灵脉残缺的秘密，许诺替她寻觅九转凝星露',
  },

  // ================= 第三幕：剑坪星变 =================
  {
    id: 'act3_rainy_sword_vigil',
    type: 'romance',
    chapter: 3,
    title: '听雪雨夜 · 剑心守灯',
    location: '听雪剑坪',
    characterId: 'shen_yanqiu',
    priority: 92,
    repeatable: false,
    conditions: { minTurn: 15, minRelation: { shen_yanqiu: 40 }, forbiddenFlags: ['shen_rainy_vigil'] },
    directorBrief:
      '星潮躁动之夜，听雪剑坪寒雨滂沱。沈砚秋独坐剑阵中央以自身修为强压裂星剑魄，肩头旧伤渗血。主角撑伞入阵替她分担星盘共鸣，向来清冷的她第一次卸下防备吐露百年师门旧誓。',
    offlineNarrative:
      '寒雨敲打着剑坪石阶，沈砚秋独坐阵眼，白衣已被雨水浸透，剑魄反噬令她眉心凝起一层白霜。见你提灯踏入阵中，她眸光微震，声音罕见地透出一丝轻颤：“阵内星煞伤人……你为何偏要进来？”',
    offlineChoices: [
      '将油纸伞倾到她头顶，以自身星脉共鸣替她分担剑煞反噬',
      '轻拭她眉间寒霜，低声道：“师姐守了这么多年，今晚换我守你。”',
      '稳坐她身侧运转功法，与她双剑合鸣稳固剑阵',
    ],
    onTriggerFlags: { shen_rainy_vigil: true },
    factToRecord: '听雪剑坪雨夜，主角替沈砚秋分担裂星剑魄反噬，得知其师门守阵旧誓',
  },
  {
    id: 'act3_sword_demon_crisis',
    type: 'combat',
    chapter: 3,
    title: '剑坪星变 · 裂星剑煞',
    location: '听雪剑坪',
    characterId: 'shen_yanqiu',
    priority: 96,
    repeatable: false,
    conditions: { minTurn: 17, forbiddenFlags: ['calmed_sword_demon'] },
    directorBrief:
      '星潮提前暴动，幽微斋影卫趁机暗算破坏剑坪阵角，地底「裂星剑魄」化煞冲天！触发关键 Boss 战，主角携手伙伴镇压剑煞、保住太素观星阁根基。',
    offlineNarrative:
      '轰然巨响撕裂夜空！听雪剑坪地底冲出一道刺目星煞剑柱，数名幽微斋影卫借乱袭来，欲夺剑魄残片。沈砚秋剑锋清吟，回眸望你：“阵眼不可破——与我并肩镇煞！”',
    offlineChoices: ['引动太素星脉，镇压裂星剑煞与幽微影卫！（进入战斗）'],
    combatEncounterId: 'sword_heart_demon',
  },
  {
    id: 'act3_xie_alliance',
    type: 'romance',
    chapter: 3,
    title: '月下孤舟 · 破局共犯',
    location: '沧溟海市',
    characterId: 'xie_fuguang',
    priority: 89,
    repeatable: false,
    conditions: { minTurn: 18, minRelation: { xie_fuguang: 45 }, forbiddenFlags: ['xie_secret_pact'] },
    directorBrief:
      '星潮大日将近，谢扶光深夜孤身赴约，将雾隐楼信物「蜃海骨令」交到主角掌心，坦言长老欲拿她献祭星仪，笑中带一丝脆弱问主角是否敢与她合谋掀翻棋盘。',
    offlineNarrative:
      '一叶小舟泊在星海雾霭间，谢扶光将温热的「蜃海骨令」轻轻按进你掌心，指尖微停片刻。她抬眼看你，往日的慵懒散去大半：“长老们算尽人心，却没算到我动了私心。大潮之日，你可敢与我做一回掀翻棋盘的共犯？”',
    offlineChoices: [
      '反手握紧她的指尖与骨令：“不止掀翻棋盘，我还要保你周全。”',
      '冷静商议太素星台的里应外合之计，令她安心',
      '调侃她终于肯说实话，笑问事成之后该如何报答自己',
    ],
    onTriggerFlags: { xie_secret_pact: true },
    factToRecord: '谢扶光将蜃海骨令托付主角，二人结成破局暗盟',
  },

  // ================= 80 好感专属结契定情事件 =================
  {
    id: 'bond_shen_dao_companion',
    type: 'romance',
    chapter: 3,
    title: '雪霁双剑 · 与子结契',
    location: '听雪剑坪',
    characterId: 'shen_yanqiu',
    priority: 99,
    repeatable: false,
    conditions: { minRelation: { shen_yanqiu: 80 }, forbiddenFlags: ['dao_companion_shen'] },
    directorBrief:
      '雪霁初晴，沈砚秋亲手将月白「听雪剑穗」系于主角剑柄，难得耳尖泛红，以剑修最郑重的礼节问主角是否愿与她结为道侣、共赴漫漫仙途。完成后正式结契。',
    offlineNarrative:
      '听雪剑坪难得放晴，晨光落满银枝。沈砚秋立于你身前，亲手将一枚绣着星纹的月白剑穗系上你的佩剑，向来沉静的双眸泛起微澜与浅红：“往日我只信手中之剑，如今……却想问一句，你可愿与我结为道侣，此后风雪同舟？”',
    offlineChoices: [
      '郑重执起她的手，以星河为誓，与沈砚秋结为道侣',
      '轻拥她入怀，笑言往后听雪剑坪再也不会冷清',
    ],
    onTriggerFlags: { dao_companion_shen: true },
    factToRecord: '主角与沈砚秋在听雪剑坪以剑穗定情，正式结为道侣',
  },
  {
    id: 'bond_jiang_dao_companion',
    type: 'romance',
    chapter: 3,
    title: '星花满圃 · 岁岁相守',
    location: '百草悬圃',
    characterId: 'jiang_zhiwei',
    priority: 99,
    repeatable: false,
    conditions: { minRelation: { jiang_zhiwei: 80 }, forbiddenFlags: ['dao_companion_jiang'] },
    directorBrief:
      '百草悬圃漫山凝星花同时盛放，姜知微眼眶亮晶晶地拉住主角衣袖，认真诉说自己不再害怕灵脉残缺，因为遇见了想一起看遍四季花开的人。完成后正式结契。',
    offlineNarrative:
      '夜风拂过百草悬圃，漫山凝星花竟在同一刻绽放出温柔星海。姜知微红着脸颊轻轻拉住你的衣袖，眼眸亮得像盛满碎星：“以前我总怕时日不多，现在却好想活很久很久……你可以做我一辈子的道侣吗？”',
    offlineChoices: [
      '温柔擦去她眼角微光，许诺陪她看遍往后千年花开，结为道侣',
      '笑着接过她递来的星花，牵紧她的手立下同心道契',
    ],
    onTriggerFlags: { dao_companion_jiang: true },
    factToRecord: '主角与姜知微在星花漫野的百草悬圃许诺终身，正式结为道侣',
  },
  {
    id: 'bond_xie_dao_companion',
    type: 'romance',
    chapter: 3,
    title: '蜃楼灯海 · 心契同舟',
    location: '沧溟海市',
    characterId: 'xie_fuguang',
    priority: 99,
    repeatable: false,
    conditions: { minRelation: { xie_fuguang: 80 }, forbiddenFlags: ['dao_companion_xie'] },
    directorBrief:
      '万盏海灯浮满沧溟水面，谢扶光收起所有伪装与试探，罕见地露出真挚羞意，以蜃楼秘术点亮双生星灯，邀主角与她结为道侣、共掌浮洲风云。完成后正式结契。',
    offlineNarrative:
      '万千海灯顺潮浮起，映得谢扶光眼尾流光潋滟。她合拢骨扇抵在你心口，声音轻软得像海风：“我骗过许多人，算计过许多局，唯独在你这里输得心甘情愿。这一生一世的道侣之约，小道友敢不敢签？”',
    offlineChoices: [
      '握住她执扇的手，笑答这一局甘愿输她一辈子，结为道侣',
      '俯身在她眉心落下一吻，与谢扶光点亮双生星灯结契',
    ],
    onTriggerFlags: { dao_companion_xie: true },
    factToRecord: '主角与谢扶光在沧溟灯海点亮双生星灯，正式结为道侣',
  },

  // ================= 第四幕：问道红尘终局 =================
  {
    id: 'act4_final_star_battle',
    type: 'combat',
    chapter: 4,
    title: '太素星台 · 终局星潮之战',
    location: '太素星台',
    characterId: 'gu_changfeng',
    priority: 100,
    repeatable: false,
    conditions: { minTurn: 23, requiredFlags: ['calmed_sword_demon'], forbiddenFlags: ['defeated_mirage_elder'] },
    directorBrief:
      '百年一遇的星潮大潮日降临！沧溟蜃楼大长老携古阵傀儡强闯太素星台，企图强行融合三枚残片。全宗门与你的红颜、挚友齐聚星台，迎来最终阴阳师式回合制决战。',
    offlineNarrative:
      '天穹星轨轰然合拢，太素星台万丈光芒直贯云霄！海雾翻涌间，蜃海大长老踏浪登崖，威压震得群山作响：“三片星盘今日归我蜃楼！拦路者死！”你长身而立，身后是你一路走来结下的羁绊与道侣。',
    offlineChoices: ['拔剑登台，迎战蜃海大长老，定鼎星盘归属！（最终决战）'],
    combatEncounterId: 'mirage_elder_boss',
  },

  // ================= 宗门日常与奇遇事件池（可循环/拓展） =================
  {
    id: 'daily_gu_bounty',
    type: 'sect',
    chapter: 1,
    title: '司天星台 · 执事悬赏',
    location: '太素星台',
    characterId: 'gu_changfeng',
    priority: 40,
    repeatable: true,
    cooldownTurns: 5,
    conditions: { minTurn: 2 },
    directorBrief:
      '顾长风执事正在核对星轨卷宗，见主角经过便顺手派发一桩整理星图或外坊巡查的小差事，视主角回答与关系好坏给予灵石或丹药赏赐。',
    offlineNarrative:
      '司天星台偏殿内，顾长风拨弄着算盘抬头冲你乐道：“来得巧！这批星轨潮汐录正缺个细心人校勘，顺便替我跑趟云崖坊市。办妥了，老夫私下多贴你几块灵石，如何？”',
    offlineChoices: [
      '爽快应下差事，顺便请教太素星盘的旧闻',
      '笑着讨价还价，问执事能不能换成一瓶凝气丹',
      '礼貌婉拒，称自己急着回洞府闭关打坐',
    ],
  },
  {
    id: 'daily_moxuanzi_divination',
    type: 'adventure',
    chapter: 2,
    title: '云崖薄雾 · 游方卦摊',
    location: '云崖夜市',
    characterId: 'mo_xuanzi',
    priority: 45,
    repeatable: true,
    cooldownTurns: 6,
    conditions: { minTurn: 4 },
    directorBrief:
      '幽微斋游方卦师墨玄子在夜市角落摆下一张黑木卦桌，邀主角抽签问运。他的卦辞暗藏对后续星潮与红颜命运的隐晦点拨，玩家态度决定与之结缘还是结怨。',
    offlineNarrative:
      '夜市尽头的青石桥畔，墨玄子慢悠悠摇着三枚星铜古钱，似笑非笑地叫住你：“这位小友眉心缠着几缕红线与星煞，颇为有趣。十块灵石算一卦，问前程还是问佳人？”',
    offlineChoices: [
      '掷下十块灵石，请他算一算红尘情缘',
      '反问幽微斋为何频频在观星阁附近出没',
      '冷眼拂袖而去，直言我命由我不由卦',
    ],
  },

  // ================= 扩充剧情：裴疏影 / 云清洛 / 四宗群像与恩怨线 =================
  {
    id: 'act1_baizhi_archive',
    type: 'sect',
    chapter: 1,
    title: '藏经阁 · 星陨残卷',
    location: '太素星台',
    characterId: 'bai_zhi',
    priority: 76,
    repeatable: false,
    conditions: { minTurn: 3, requiredFlags: ['saw_astrolabe_anomaly'], forbiddenFlags: ['read_starfall_scroll'] },
    directorBrief:
      '藏经阁守书师姐白芷见主角神色思索，悄悄引主角翻阅百年前「星陨之变」残破手札，揭示当年太素观星阁、沧溟蜃楼、烬火锻庭与幽微斋四宗曾共铸星盘的秘辛。',
    offlineNarrative:
      '藏经阁檀香袅袅，白芷师姐轻步走来，将一卷泛黄的竹简放在案上：“听闻你昨夜在星台引发共鸣？这卷《观星旧录》记载着百年前四宗共铸星盘的真相——只是近些年被阁主封在偏架，莫要外传。”',
    offlineChoices: [
      '虚心向白芷请教四宗旧盟破裂的真正原因',
      '重点翻查其中关于「烬火锻庭」与「幽微斋」的记载',
      '谢过师姐好意，顺手赠她一盏灵茶结下善缘',
    ],
    onTriggerFlags: { read_starfall_scroll: true },
    factToRecord: '白芷师姐借阅星陨残卷，主角得知百年前四宗共铸星盘的秘辛',
  },
  {
    id: 'act1_pei_shuying_arrival',
    type: 'main',
    chapter: 1,
    title: '红衣叩山 · 烬火讨契',
    location: '听雪剑坪',
    characterId: 'pei_shuying',
    priority: 84,
    repeatable: false,
    conditions: { minTurn: 4, forbiddenFlags: ['met_pei_shuying'] },
    directorBrief:
      '烬火锻庭大小姐裴疏影身着红衣、背负玄铁重剑大步登上观星阁，执家族百年「星铁旧契」要求查验星盘。她性子直爽火辣，与守门弟子起争执时正巧撞见主角。',
    offlineNarrative:
      '山门钟鼓未歇，一道火红身影已提着丈许玄铁重剑踏雪而上，高马尾在山风中飞扬。裴疏影将重剑往青石地一顿，火星四溅，扬眉扫向你：“喂！太素观星阁管事的呢？本小姐奉烬火锻庭之命来讨百年星铁旧契，你们不会想赖账吧？”',
    offlineChoices: [
      '不卑不亢迎上前，以剑道礼节请她入偏殿细谈旧契',
      '笑着激她一句：“姑娘剑气好盛，莫非是锻炉缺火来借星辉？”',
      '搬出太素真人名号压阵，示意她不可在山门造次',
    ],
    onTriggerFlags: { met_pei_shuying: true },
    factToRecord: '烬火锻庭大小姐裴疏影携百年星铁旧契登门太素观星阁，与主角不打不相识',
  },
  {
    id: 'act2_yun_qingluo_divination',
    type: 'romance',
    chapter: 2,
    title: '星夜素纱 · 无命变数',
    location: '太素星台',
    characterId: 'yun_qingluo',
    priority: 90,
    repeatable: false,
    conditions: { minTurn: 8, forbiddenFlags: ['met_yun_qingluo'] },
    directorBrief:
      '月华如水，幽微斋司命圣女云清洛孤身现身太素星台外廊，手捧发光青铜星仪。她轻声告知主角，幽微斋推演百年星潮死卦中，唯独主角是「无命之变数」，并暗中提醒主角提防沧溟海市的杀机。',
    offlineNarrative:
      '星河低垂，一道月银淡紫的素纱身影静立石栏边，指尖青铜星仪缓缓自转。云清洛转眸望你，目光澄澈如水：“我算过九百九十九道星潮死卦，唯有你不在命轨之内……沧溟海市将有血光，请收好这枚避煞星符。”',
    offlineChoices: [
      '温柔接过星符，轻声问她冒着违逆幽微斋的风险相助究竟为何',
      '打趣道：“既然我不在命轨之内，那圣女的命，我也顺手替你改了如何？”',
      '警觉追问她与墨玄子的关系，怀疑幽微斋另有所图',
    ],
    onTriggerFlags: { met_yun_qingluo: true },
    factToRecord: '幽微斋司命圣女云清洛深夜现身预警，称主角是百年死卦中唯一变数',
  },
  {
    id: 'act2_taisu_audience',
    type: 'main',
    chapter: 2,
    title: '云殿问心 · 阁主密谈',
    location: '太素星台',
    characterId: 'taisu_zhenren',
    priority: 87,
    repeatable: false,
    conditions: { minTurn: 11, requiredFlags: ['visited_mirage_market'], forbiddenFlags: ['met_taisu_master'] },
    directorBrief:
      '太素真人于云海正殿单独召见主角，考验主角对四宗博弈、星盘归属的见解。玩家回答体现出的正道/机变/痴情倾向将直接影响阁主对主角的信任与后续密令。',
    offlineNarrative:
      '云殿香烟袅袅，太素真人轻拂银须，目光如古井深潭般落在你身上：“海市风波已起，烬火锻庭与幽微斋亦蠢蠢欲动。你既身怀星屑，若星潮大日来临，你欲以星盘护苍生、震四宗，还是只护你心中所念之人？”',
    offlineChoices: [
      '朗声答道：“大义与私情皆不愿负，我愿以手中剑走出第三条路。”',
      '沉稳分析四宗利害，提议联合烬火锻庭制衡沧溟蜃楼',
      '直言不讳：“苍生太重，我只愿护住太素同门与身边在意之人。”',
    ],
    onTriggerFlags: { met_taisu_master: true },
    factToRecord: '主角获太素真人单独召见问心，阁主开始将主角视为星潮大局的关键人物',
  },
  {
    id: 'act2_pei_lie_challenge',
    type: 'combat',
    chapter: 2,
    title: '酒楼醉剑 · 裴烈护妹',
    location: '云崖夜市',
    characterId: 'pei_lie',
    priority: 83,
    repeatable: false,
    conditions: { minTurn: 12, requiredFlags: ['met_pei_shuying'], forbiddenFlags: ['won_pei_lie_duel'] },
    directorBrief:
      '云崖夜市酒楼中，主角正与裴疏影痛饮论剑，烬火锻庭少庭主裴烈突然大步闯入，见妹妹对主角眉眼带笑顿时醋意大发（护妹狂魔），当场拍案邀战一试主角斤两！',
    offlineNarrative:
      '酒坛刚开，木门轰然被推开。烬火锻庭少庭主裴烈大步踏入，瞪着你与身旁笑吟吟的裴疏影，抱拳冷哼：“好小子，拐着我妹喝烈酒？想跟烬火锻庭攀交情，先接住我这双熔火重锤！”裴疏影翻了个白眼却悄悄冲你眨眼加油。',
    offlineChoices: ['欣然赴约演武，打服这位护妹狂魔！（进入战斗）'],
    combatEncounterId: 'duel_pei_lie',
  },
  {
    id: 'act3_xiao_chen_clash',
    type: 'combat',
    chapter: 3,
    title: '蜃海决裂 · 宿敌萧沉',
    location: '沧溟海市',
    characterId: 'xiao_chen',
    priority: 91,
    repeatable: false,
    conditions: { minTurn: 16, requiredFlags: ['cleared_mirage_ambush'], forbiddenFlags: ['defeated_xiao_chen'] },
    directorBrief:
      '大长老首徒萧沉带暗卫堵住海市渡口，当众以家族名义婚约施压谢扶光，并讥讽主角不自量力。主角挺身护住谢扶光，与宿敌萧沉展开生死斗法！',
    offlineNarrative:
      '海风猎猎，萧沉负手立于渡口高台，嘴角噙着阴冷笑意：“扶光师妹，长老已定下星潮大日的婚仪与祭阵，何必与这太素观星阁的小卒纠缠？”他抬手一挥，蜃楼暗卫齐齐拔刃封锁去路！',
    offlineChoices: ['护在谢扶光身前，正面迎战宿敌萧沉！（进入战斗）'],
    combatEncounterId: 'duel_xiao_chen',
  },
  {
    id: 'act3_pei_forge_heart',
    type: 'romance',
    chapter: 3,
    title: '熔炉星火 · 红衣软肋',
    location: '云崖夜市',
    characterId: 'pei_shuying',
    priority: 88,
    repeatable: false,
    conditions: { minTurn: 16, minRelation: { pei_shuying: 45 }, forbiddenFlags: ['pei_forge_secret'] },
    directorBrief:
      '夜深人静，裴疏影独自在临时锻炉前反复锤炼星铁却屡屡失败，难得收起豪爽伪装，坦白烬火锻庭地脉枯竭的隐忧。主角以自身星脉灵辉助她淬火成剑，二人情愫暗生。',
    offlineNarrative:
      '炉火噼啪作响，裴疏影额角挂着细汗，罕见地垂眸看着案上裂开的星铁剑坯，声音低了几分：“别看我平时嚣张……锻庭地脉快撑不住了。我怕保不住爹娘留下的炉火。”',
    offlineChoices: [
      '将掌心覆上她握锤的手，引动太素星辉与她一同重淬剑坯',
      '递上烈酒碰杯，豪气许诺：“星盘重聚之日，我亲手替烬火锻庭重燃地脉。”',
      '轻替她擦去脸颊灰痕，温柔笑道：“天塌下来，还有我替你顶一半。”',
    ],
    onTriggerFlags: { pei_forge_secret: true },
    factToRecord: '主角以星辉助裴疏影淬火成剑，得知烬火锻庭地脉枯竭之秘',
  },
  {
    id: 'act3_yun_fate_lamps',
    type: 'romance',
    chapter: 3,
    title: '逆命灯阵 · 破卦之诺',
    location: '太素星台',
    characterId: 'yun_qingluo',
    priority: 90,
    repeatable: false,
    conditions: { minTurn: 17, minRelation: { yun_qingluo: 45 }, forbiddenFlags: ['yun_fate_secret'] },
    directorBrief:
      '幽微斋传信催促云清洛归山准备「燃命推演」，她独自在星台点亮七盏续命星灯。主角撞破真相后，誓言绝不让幽微斋拿她祭天，令向来顺命的云清洛第一次生出抗争宿命的勇气。',
    offlineNarrative:
      '七盏银灯在夜雾中摇曳，云清洛指尖微微发白，青铜星仪上赫然浮现一道燃命凶卦。见你急步赶来，她轻轻垂睫：“掌教命我大潮之日燃命卜星……原来，我也会舍不得离开这人间。”',
    offlineChoices: [
      '伸手按停旋转的青铜星仪，斩钉截铁道：“这破卦我替你砸了，谁也别想动你。”',
      '紧紧拥住微颤的她，低声承诺：“你救过我一命，往后你的命归我守着。”',
      '与她共同改写星灯阵纹，以自身星脉分担反噬天机',
    ],
    onTriggerFlags: { yun_fate_secret: true },
    factToRecord: '主角得知幽微斋欲令云清洛燃命卜星，立誓替她逆转死卦',
  },
  {
    id: 'bond_pei_dao_companion',
    type: 'romance',
    chapter: 3,
    title: '烈酒红衣 · 双剑结契',
    location: '听雪剑坪',
    characterId: 'pei_shuying',
    priority: 99,
    repeatable: false,
    conditions: { minRelation: { pei_shuying: 80 }, forbiddenFlags: ['dao_companion_pei'] },
    directorBrief:
      '裴疏影亲手用星铁锻成一对双生剑佩，红着耳根塞进主角怀里，故作凶巴巴地问主角敢不敢娶她这个烬火锻庭大小姐当道侣。完成后正式结契。',
    offlineNarrative:
      '夕阳将云海染成炽金，裴疏影把一枚尚带炉温的星铁双剑佩塞进你掌心，明明耳根红透却仍扬着下巴：“喂！本小姐生平第一次给人锻定情剑佩——你接还是不接？接了，这辈子就只能是我一个人的道侣！”',
    offlineChoices: [
      '大笑着一把将她拉入怀中，接下剑佩与裴疏影结为道侣',
      '郑重佩上星铁剑佩，与她碰酒立下生死同心之誓',
    ],
    onTriggerFlags: { dao_companion_pei: true },
    factToRecord: '主角与裴疏影以星铁双剑佩定情，正式结为道侣',
  },
  {
    id: 'bond_yun_dao_companion',
    type: 'romance',
    chapter: 3,
    title: '星穹月下 · 执手逆命',
    location: '太素星台',
    characterId: 'yun_qingluo',
    priority: 99,
    repeatable: false,
    conditions: { minRelation: { yun_qingluo: 80 }, forbiddenFlags: ['dao_companion_yun'] },
    directorBrief:
      '星河灿烂，云清洛第一次放下青铜星仪，主动牵起主角的手，柔声说自己的卦象里终于只剩下一个名字。完成后正式结契。',
    offlineNarrative:
      '漫天星辉落满太素星台，云清洛轻轻放下掌中寸步不离的青铜星仪，主动牵住你的指尖，眼眸清澈而滚烫：“我不再问天命几何了。若此生能与你结为道侣，哪怕逆尽九霄星轨，清洛也甘之如饴。”',
    offlineChoices: [
      '反手十指相扣，以满天星河为证，与云清洛结为道侣',
      '轻吻她眉间微凉星印，许诺从此岁岁朝朝不负佳人',
    ],
    onTriggerFlags: { dao_companion_yun: true },
    factToRecord: '主角与云清洛在太素星台执手逆命，正式结为道侣',
  },

  // ================= 妖怪妖兽与太古真龙奇遇战线 =================
  {
    id: 'adventure_nine_tail_fox',
    type: 'combat',
    chapter: 1,
    title: '月竹狐火 · 九尾赤狐妖',
    location: '百草悬圃',
    characterId: 'jiang_zhiwei',
    priority: 74,
    repeatable: false,
    conditions: { minTurn: 6, forbiddenFlags: ['defeated_nine_tail_fox'] },
    directorBrief:
      '星潮微动，一头潜修三百年的九尾赤狐妖携青丘幻蝶趁夜潜入百草悬圃后山竹林，妄图盗取凝星灵泉。主角与伙伴在月夜竹海间迎战妖火与魅惑推条。',
    offlineNarrative:
      '后山竹林忽然升起漫天绯红妖火，一阵银铃般的轻笑在雾中回荡。竹影深处，一头尾燃赤焰的九尾妖狐缓步现身，琥珀妖瞳直勾勾盯着灵泉：“好精纯的星灵之气……小修士，借你一身修为助我化形如何？”',
    offlineChoices: ['拔剑护泉，迎战九尾赤狐妖与幻音妖蝶！（进入战斗）'],
    combatEncounterId: 'bamboo_fox_demon',
  },
  {
    id: 'adventure_abyss_flood_dragon',
    type: 'combat',
    chapter: 2,
    title: '沧溟怒涛 · 玄冥黑蛟',
    location: '沧溟海市',
    characterId: 'xie_fuguang',
    priority: 81,
    repeatable: false,
    conditions: { minTurn: 13, requiredFlags: ['visited_mirage_market'], forbiddenFlags: ['defeated_abyss_dragon'] },
    directorBrief:
      '沧溟海市外海突掀百丈墨浪，盘踞深渊化龙未成的大妖兽「玄冥黑蛟」受星仪波动惊醒，翻涌黑水冲击浮空海市结界。谢扶光与主角登舟共斩妖蛟。',
    offlineNarrative:
      '海市外围钟声急鸣，漆黑海水轰然炸裂！一条十丈长的玄冥黑蛟破浪冲天，寒鳞泛着幽蓝电光，龙啸未成却已震碎半数灯船。谢扶光收扇凝眸：“这畜生借星潮冲关化龙，若不镇住，整座海市都会倾覆！”',
    offlineChoices: ['御剑踏浪，迎战深渊妖兽玄冥黑蛟！（进入战斗）'],
    combatEncounterId: 'abyss_flood_dragon',
  },
  {
    id: 'adventure_tomb_bone_yaoguai',
    type: 'combat',
    chapter: 3,
    title: '荒冢幽灯 · 旱魃骨妖',
    location: '云崖夜市',
    characterId: 'pei_shuying',
    priority: 82,
    repeatable: false,
    conditions: { minTurn: 19, forbiddenFlags: ['defeated_tomb_yaoguai'] },
    directorBrief:
      '星煞外泄引动云崖古战场荒冢异变，身披残甲的旱魃骨妖携噬魂鬼灯夜袭山道。裴疏影提重剑拦路，邀主角共破荒冢妖邪。',
    offlineNarrative:
      '山道雾气骤冷，数盏幽绿鬼灯飘摇升空，一具身披古战残甲的旱魃骨妖自荒冢裂隙中缓步走出，骨爪刮擦石壁发出刺耳尖啸。裴疏影横剑而笑：“正愁重剑缺块磨刀石——敢不敢跟我一起斩了这头千年骨妖？”',
    offlineChoices: ['并肩燃剑，净化荒冢旱魃骨妖！（进入战斗）'],
    combatEncounterId: 'tomb_bone_yaoguai',
  },
  {
    id: 'adventure_star_dragon_trial',
    type: 'combat',
    chapter: 4,
    title: '九霄龙吟 · 太古星渊苍龙',
    location: '太素星台',
    characterId: 'yun_qingluo',
    priority: 94,
    repeatable: false,
    conditions: { minTurn: 21, forbiddenFlags: ['passed_star_dragon_trial'] },
    directorBrief:
      '星潮大潮前夕，沉眠九霄星海的太古神兽「太古星渊苍龙」破云降临太素星台！它并非邪祟，而是检验星盘执掌者的天道真龙。通过苍龙试炼后，主角将得真龙星魄赐福，战力与声望震动四宗。',
    offlineNarrative:
      '穹顶云海轰然分开，一声震彻九霄的太古龙吟响彻浮洲！一条周身流转金青星辉、角似鹿、鳞如星河的东方真龙盘旋降临太素星台，龙眸如炬俯瞰众生：“百年星潮再启——欲执太素星盘者，先接本尊三道星渊龙息！”',
    offlineChoices: ['孤身与同袍共迎太古真龙试炼！（进入战斗）'],
    combatEncounterId: 'celestial_star_dragon',
  },

  // ================= 7位女主三段个人羁绊支线（共 21 个） =================
  // --- 1. 沈砚秋 ---
  {
    id: 'bond_shen_01',
    type: 'romance',
    chapter: 1,
    title: '雪峰热茶与鹅绒道袍图纸',
    location: '剑雪峰',
    characterId: 'shen_yanqiu',
    priority: 86,
    repeatable: false,
    conditions: { minRelation: { shen_yanqiu: 20 }, forbiddenFlags: ['shen_bond_1_done'] },
    directorBrief: '好感20+在剑雪峰触发。带桂花热茶与焦糖灵糕探望雪地练剑的沈砚秋，却意外飘落“修仙界限定版白鹅绒防寒羽绒服”草图，引得清冷师姐微怔并悄悄收好图纸。',
    offlineNarrative:
      '万仞之上的剑雪峰漫天飞雪，你拎着桂花热灵茶与焦糖灵糕爬上古剑台，正撞见沈砚秋归剑入鞘。她刚淡淡说“剑修以灵力御寒，无需外物取暖”，一阵山风却吹落你袖口那张画着圆滚滚雪球小人、标注“充绒量300克、零下三十度保命神装”的炭笔草图！沈砚秋盯着草图眉梢轻抽：“……谁会穿得像只胖雪团上阵杀敌？”却还是在听说“总得有人替你操心夜里冷不冷”后，不动声色把草图折整齐收进了袖袋。',
    offlineChoices: [
      '灵力御寒终究费心神。师姐每天替全宗守阵，总得有人替你操心夜里冷不冷',
      '师姐别急着嫌弃！回头我找苏晚星在夹层里刻个恒温星阵，保证既显瘦又保暖',
    ],
    onTriggerFlags: { shen_bond_1_done: true },
    factToRecord: '在剑雪峰为沈砚秋送热茶并留下“白鹅绒防寒道袍”草图，清冷师姐悄然收好',
  },
  {
    id: 'bond_shen_02',
    type: 'romance',
    chapter: 2,
    title: '雨夜剑煞：地底镇压的裂星剑魄',
    location: '剑雪峰',
    characterId: 'shen_yanqiu',
    priority: 91,
    repeatable: false,
    conditions: {
      minRelation: { shen_yanqiu: 45 },
      requiredFlags: ['shen_bond_1_done'],
      forbiddenFlags: ['shen_bond_2_done'],
    },
    directorBrief: '好感45+触发。子夜雷暴玉简红光警报，主角冒雨冲上剑雪峰，发现沈砚秋十年来独自用血肉之躯强压地底【裂星剑魄】反噬，主角强行入阵以折叠屏玉简分担半数剑煞。',
    offlineNarrative:
      '子夜雷雨倾盆，你的折叠屏玉简突然发出刺耳红光警报！冒雨冲上古剑台，只见青石板寸寸龟裂，暗红剑煞如血柱翻涌。沈砚秋单膝跪在积水中，素白长袍浸透冷雨，唇角溢出一缕猩红血丝，却仍厉声喝你退出百丈之外：“地底镇压着百年前碎裂的【裂星剑魄】，百年前师尊便是为压制它才道消身陨！这是听雪代执剑一个人的宿命！”话音未落，你怀里的折叠屏玉简自动浮空撑开蔚蓝星芒，硬生生替她分流了一半狂暴剑煞。',
    offlineChoices: [
      '大步冲进阵眼握住她冰冷发抖的剑柄：“十年硬扛你累不累啊？从今晚起这破剑魄归我们俩一起管！”',
      '迅速渡出护心丹并按星盘导流阵纹补齐缺口，助她把煞气稳稳导回地底',
    ],
    onTriggerFlags: { shen_bond_2_done: true, knows_shen_secret: true },
    factToRecord: '子夜暴雨中冲入古剑台替沈砚秋分担裂星剑魄反噬，得知其十年孤守剑雪峰的秘密',
  },
  {
    id: 'bond_shen_03',
    type: 'romance',
    chapter: 3,
    title: '听雪长明：不再独守的寒夜',
    location: '剑雪峰',
    characterId: 'shen_yanqiu',
    priority: 95,
    repeatable: false,
    conditions: {
      minRelation: { shen_yanqiu: 70 },
      requiredFlags: ['shen_bond_2_done'],
      forbiddenFlags: ['shen_heart_unlocked'],
    },
    directorBrief: '好感70+触发。晴雪初霁，沈砚秋在石屋檐下挂起暖黄星纹长明灯，亲手将佩戴十年的【冰晶听雪剑穗】系于主角剑柄，表明此生剑心与守候。',
    offlineNarrative:
      '雨雪初歇的清晨，朝阳给剑雪峰镀上暖金。你上山复诊阵眼时，意外发现沈砚秋平日里冷清肃杀的石屋檐下，竟挂起了一盏暖黄色星纹长明灯，还添了张可供两人对坐的小茶桌。她轻声笑道：“从前我总觉得听雪剑坪就该终年寒冷孤寂，直到那天暴雨夜你冲进阵眼才想明白——守住剑阵，是为了护住山下温暖的烟火，而不是把自己冻成一块寒石。”她解下佩戴十年的【冰晶听雪剑穗】系在你剑柄上：“只要抬头看见剑雪峰上的光，就知道这里一直有人等你回来。”',
    offlineChoices: [
      '郑重握紧佩剑与她的手：“此生绝不负这盏长明灯，也不负师姐剑心。”',
      '笑着坐下共饮暖茶：“往后每个冬夜，我都陪师姐一起守着这盏灯。”',
    ],
    onTriggerFlags: { shen_heart_unlocked: true },
    factToRecord: '沈砚秋在剑雪峰点亮长明灯并交付冰晶听雪剑穗，解锁终极羁绊',
  },

  // --- 2. 姜知微 ---
  {
    id: 'bond_jiang_01',
    type: 'romance',
    chapter: 1,
    title: '修仙界第一位米其林三星炼丹师',
    location: '百草悬圃',
    characterId: 'jiang_zhiwei',
    priority: 86,
    repeatable: false,
    conditions: { minRelation: { jiang_zhiwei: 20 }, forbiddenFlags: ['jiang_bond_1_done'] },
    directorBrief: '好感20+在百草悬圃触发。姜知微照着主角随手画的“珍珠奶茶”秘方，用灵鹿鲜奶、凝星茶底和黑玉星珠熬出“灵气快乐水”，连白芷和顾长风都喝呆了。',
    offlineNarrative:
      '午后的百草悬圃飘来一股极其熟悉的焦糖奶香！姜知微系着沾满灵粉的小围裙，捧着两只剔透玉杯小跑过来：“师弟快尝尝！我照你上次画的‘珍珠奶茶’秘方，用灵鹿鲜奶、凝星茶底和灵糯搓的黑玉星珠熬了一大锅——刚才白芷师姐喝了一杯差点把《太素药典》拿反了，顾长老也偷偷蹭了两杯！”你猛吸一口，Q弹星珠在舌尖爆开甘甜，修为居然还涨了一小截！',
    offlineChoices: [
      '“七分甜、灵气满分！咱俩把配比精确到克，你就是修仙界第一位米其林三星炼丹师！”',
      '“茶比现代网红店还好喝一万倍，但最甜的还是知微亲手泡的这份心意。”',
    ],
    onTriggerFlags: { jiang_bond_1_done: true },
    factToRecord: '在百草悬圃与姜知微共创修仙界版珍珠奶茶，拉钩成为终身试茶搭子',
  },
  {
    id: 'bond_jiang_02',
    type: 'romance',
    chapter: 2,
    title: '深夜暖房的秘密：残缺灵脉与枯萎星草',
    location: '百草悬圃',
    characterId: 'jiang_zhiwei',
    priority: 91,
    repeatable: false,
    conditions: {
      minRelation: { jiang_zhiwei: 45 },
      requiredFlags: ['jiang_bond_1_done'],
      forbiddenFlags: ['jiang_bond_2_done'],
    },
    directorBrief: '好感45+触发。主角深夜送灵泉时撞破姜知微在玻璃暖房强忍疼痛吞压煞丹药，得知她出生受星陨煞气余波所伤、灵脉残缺三成且寿元不过二十五岁的秘密。',
    offlineNarrative:
      '深夜来百草悬圃送晨露灵泉时，你透过药园深处的玻璃暖房，听见里面传来压抑痛苦的咳嗽声。推门而入，平日里总是笑盈盈的姜知微正蜷在花架旁，苍白着脸颤抖吞下苦涩的压煞丹，面前那株【九转凝星草】正被暗灰煞气缠绕枯萎。她慌忙藏起药瓶强笑，却在你轻握住她腕间青色暗伤时彻底红了眼眶：“我出生时被星陨余波伤了三成灵脉，若星潮前炼不出【九转凝星露】，我的寿元撑不过二十五岁……我不想让师姐和大家难过，才每天拼命笑给你们看。”',
    offlineChoices: [
      '替她擦干眼泪：“傻瓜，这种事怎么能一个人扛？从今晚起，你的灵脉和星草我管定了！”',
      '“别哭！星草发黑是酸碱失衡，咱们用现代恒温无菌温室+分段萃取法三天救活它！”',
    ],
    onTriggerFlags: { jiang_bond_2_done: true, knows_jiang_secret: true },
    factToRecord: '深夜暖房撞破姜知微灵脉残缺三成、寿元危机之秘，立誓助她炼成九转凝星露',
  },
  {
    id: 'bond_jiang_03',
    type: 'romance',
    chapter: 3,
    title: '九转星露成：漫山星花为你开',
    location: '百草悬圃',
    characterId: 'jiang_zhiwei',
    priority: 95,
    repeatable: false,
    conditions: {
      minRelation: { jiang_zhiwei: 70 },
      requiredFlags: ['jiang_bond_2_done'],
      forbiddenFlags: ['jiang_heart_unlocked'],
    },
    directorBrief: '好感70+触发。经过七天七夜恒温灵雾培植与92℃科学分段控火，九转凝星露圆满凝成！姜知微灵脉痊愈，漫山灵花同时盛放。',
    offlineNarrative:
      '经过七天七夜的恒温灵雾培植与苏晚星赞助的星辉补光阵，枯萎的九转凝星草轰然绽放出九片星钻花瓣！在你92℃科学分段控火下，璀璨的【九转凝星露】完美凝成！姜知微服下星露的瞬间，腕间枯枝暗伤彻底消融，整座百草悬圃上万株灵花在同一刻迎着朝阳齐齐盛放！她站在漫天花瓣雨中踮起脚尖，摘下一朵星花别在你衣襟前：“师弟你看，我的灵脉全好啦！往后千年万里，我的首席试茶搭子兼专属炼丹搭档——可不许中途跑掉哦！”',
    offlineChoices: [
      '牵紧她温暖的手：“好，往后千年万里，百草悬圃和我都一直陪着你。”',
      '笑着刮她鼻尖：“跑不掉的，还要一起开遍九霄米其林炼丹茶馆呢！”',
    ],
    onTriggerFlags: { jiang_heart_unlocked: true },
    factToRecord: '九转凝星露功成治愈姜知微灵脉，漫山星花齐放解锁终极羁绊',
  },

  // --- 3. 苏晚星 ---
  {
    id: 'bond_su_01',
    type: 'romance',
    chapter: 1,
    title: '灵犀原型机 0.1 版的跨界秘密',
    location: '天机器阁',
    characterId: 'su_wanxing',
    priority: 86,
    repeatable: false,
    conditions: { minRelation: { su_wanxing: 20 }, forbiddenFlags: ['su_bond_1_done'] },
    directorBrief: '好感20+在天机器阁触发。苏晚星扫描主角的折叠屏玉简，发现竟是自己三年前炸炉飞进空间裂缝的【灵犀原型机 TX-001】，终于找到能一起 Code Review 阵法图的知音！',
    offlineNarrative:
      '踏入满屋悬浮齿轮与发光电路阵法的天机器阁，苏晚星戴着单片灵镜兴奋地扫描完你的折叠屏玉简，语速快得像开了二倍速：“天呐！底板编号 `TX-001`，真的是我三年前炸炉飞进空间裂缝的【灵犀原型机 0.1 版】！最离谱的是，你居然听得懂‘并发阻塞’、‘内存泄漏’和‘热更新’？！”她顶着黑眼圈委屈垮下肩：“我跟长老讲聚灵阵需要解耦重构，他们只会夸我道语玄奥……我在这个修仙界当了五年独行侠架构师，连个一起 Code Review 的人都没有！”',
    offlineChoices: [
      '“何止听得懂！我还懂微服务拆分与熔断降级，今天咱俩就把聚灵阵升级成 2.0 高可用版！”',
      '“架构升级不急，先喝杯刚泡好的 65 度热灵茶，不许再当修仙界 007 了。”',
    ],
    onTriggerFlags: { su_bond_1_done: true },
    factToRecord: '揭开折叠屏玉简即灵犀原型机 TX-001 的真相，与苏晚星结成跨界技术知音',
  },
  {
    id: 'bond_su_02',
    type: 'romance',
    chapter: 2,
    title: '通宵 Debug：太素星盘的“内存泄漏”危机',
    location: '天机器阁',
    characterId: 'su_wanxing',
    priority: 91,
    repeatable: false,
    conditions: {
      minRelation: { su_wanxing: 45 },
      requiredFlags: ['su_bond_1_done'],
      forbiddenFlags: ['su_bond_2_done'],
    },
    directorBrief: '好感45+触发。萧沉暗中在太素星盘塞入恶意【死循环魔纹】导致灵力占用率飙升至98%，“灵气内存泄漏”即将炸盘！主角陪苏晚星结对编程抢修底层模块。',
    offlineNarrative:
      '深夜天机器阁红光警报大作！苏晚星头发乱糟糟地趴在草稿玉简堆里，眼圈微红：“我查出星潮暴动的底层原因了！太素星盘本就存在‘灵气内存泄漏’，萧沉那帮混蛋还暗中塞了一段恶意【死循环魔纹】，现在灵力占用率已经飙到 98%！赶在大潮前重构不了底层清理模块，整座星盘就会直接死机崩毁……可我熬了五天五夜，死活过不了编译测试！”',
    offlineChoices: [
      '拉凳子坐到她身旁：“别慌，结对编程我在行！你写灵气回收阵纹，我来写限流熔断防火墙！”',
      '拿掉她发抖的玉笔指指自己肩膀：“大脑过载写不出好代码，先靠我肩上睡半个时辰。”',
    ],
    onTriggerFlags: { su_bond_2_done: true, knows_su_secret: true },
    factToRecord: '与苏晚星通宵 Debug 修复太素星盘“内存泄漏”与死循环魔纹危机',
  },
  {
    id: 'bond_su_03',
    type: 'romance',
    chapter: 3,
    title: '5G 灵气物联网与置顶唯一联系人',
    location: '天机器阁',
    characterId: 'su_wanxing',
    priority: 95,
    repeatable: false,
    conditions: {
      minRelation: { su_wanxing: 70 },
      requiredFlags: ['su_bond_2_done'],
      forbiddenFlags: ['su_heart_unlocked'],
    },
    directorBrief: '好感70+触发。星盘架构大功告成，宗门灵气吞吐暴涨200%，折叠屏升级“九霄 5G 灵犀 Pro”，苏晚星红着脸把主角设为唯一置顶联系人。',
    offlineNarrative:
      '随着最后一枚校验符稳稳落位，天机器阁整面投影墙轰然亮起纯净翡翠绿光！太素星盘内存泄漏彻底修复，宗门灵气吞吐率暴涨 200%，你的折叠屏玉简也升级成了满格信号的“九霄 5G 灵犀 Pro”！消了黑眼圈、换上一身清爽青白星纹裙的苏晚星耳根通红，把玉简递到你眼前：“我给你加了最高优先级的 0 毫秒专属信道……还把唯一置顶联系人悄悄改成了你的名字。以后不出 Bug 的时候，就陪我一起摸鱼喝茶好不好？”',
    offlineChoices: [
      '笑着签下最高权限：“遵命，我的首席大架构师，以后只陪你摸鱼喝茶。”',
      '轻吻她额头：“以后天道再出 Bug，我们一起通宵修，一辈子不离线。”',
    ],
    onTriggerFlags: { su_heart_unlocked: true },
    factToRecord: '苏晚星升级 5G 灵犀 Pro 并设主角为唯一置顶联系人，解锁终极羁绊',
  },

  // --- 4. 谢扶光 ---
  {
    id: 'bond_xie_01',
    type: 'romance',
    chapter: 1,
    title: '云崖夜市 VIP 黑金卡商业风暴',
    location: '蜃楼珍宝阁',
    characterId: 'xie_fuguang',
    priority: 86,
    repeatable: false,
    conditions: { minRelation: { xie_fuguang: 20 }, forbiddenFlags: ['xie_bond_1_done'] },
    directorBrief: '好感20+在蜃楼珍宝阁触发。你教谢扶光玩“VIP黑金卡+消费积分盲盒+砍一刀免运费”，单夜流水顶过去三个月，连顾长风都戴斗笠来办卡！',
    offlineNarrative:
      '踏进蜃楼珍宝阁三楼雅间，整张紫檀木长桌上堆满了闪闪发光的中品灵石与烫金账簿！谢扶光斜倚软榻笑得凤眸弯弯：“小财神，照你教的那套‘充一千灵石赠 VIP 黑金卡 + 积分原石盲盒 + 好友砍一刀免运费’组合拳，昨夜云崖夜市从街头排到街尾，流水顶过去整整三个月！最逗的是你们太素那位天天喊节俭的顾长风长老，今早居然戴着斗笠偷偷来办了张黑金卡，还连抽三发盲盒！”',
    offlineChoices: [
      '“把会员积分打通到烬火锻庭修兵器、幽微斋算卦，咱们建一座九霄跨宗商业帝国！”',
      '“灵石虽好赚，能看见谢大掌柜卸下防备笑得这么开心，比赚一万灵石都划算。”',
    ],
    onTriggerFlags: { xie_bond_1_done: true },
    factToRecord: '在蜃楼珍宝阁联手谢扶光掀起 VIP 黑金卡商业风暴，赢得三成干股与倾心',
  },
  {
    id: 'bond_xie_02',
    type: 'romance',
    chapter: 2,
    title: '听潮茶寮的暗涌：祭品宿命与虚伪婚约',
    location: '听潮茶寮',
    characterId: 'xie_fuguang',
    priority: 91,
    repeatable: false,
    conditions: {
      minRelation: { xie_fuguang: 45 },
      requiredFlags: ['xie_bond_1_done'],
      forbiddenFlags: ['xie_bond_2_done'],
    },
    directorBrief: '好感45+在听潮茶寮触发。海风冷月下，谢扶光褪去妩媚假面，坦言沧溟大长老逼她交出夜市财权与萧沉联姻，实则想在大潮日用她的雾隐灵体活祭修补【蜃海星仪】。',
    offlineNarrative:
      '深夜听潮茶寮打烊，唯有临海露台孤零零点着盏防风灯。谢扶光褪去所有八面玲珑的假面，仰头饮尽烈酒，眼底燃起寒意：“九娘截获了沧溟本宗密令——大长老命我三日内交出夜市全部财权，回宗履行与萧沉那个伪君子的婚约。更狠的是，他真正的打算是星潮大潮日拿我这具天生雾隐灵体作活祭，强行修补破损的【蜃海星仪】！”她望着微红眼尾冷笑：“外人当我是沧溟少主，在老家伙眼里，我不过是养肥了随时丢进火坑的棋子。”',
    offlineChoices: [
      '夺过酒壶紧握她冰凉的手：“抽身？谁敢拿我的人当棋子，咱俩就把他棋盘连桌子一块掀翻！”',
      '“萧沉勾结劫修的罪证加上九成商会财权全在你手里——咱们开长老院股东大会反向罢免他！”',
    ],
    onTriggerFlags: { xie_bond_2_done: true, knows_xie_secret: true },
    factToRecord: '在听潮茶寮得知谢扶光将被大长老活祭修补星仪的绝密危机，誓言共掀棋盘',
  },
  {
    id: 'bond_xie_03',
    type: 'romance',
    chapter: 3,
    title: '执扇江湖：沧溟新主',
    location: '蜃楼珍宝阁',
    characterId: 'xie_fuguang',
    priority: 95,
    repeatable: false,
    conditions: {
      minRelation: { xie_fuguang: 70 },
      requiredFlags: ['xie_bond_2_done'],
      forbiddenFlags: ['xie_heart_unlocked'],
    },
    directorBrief: '好感70+触发。萧沉败露、商盟倒戈，谢扶光以雷霆手段正式执掌沧溟蜃楼，庆功夜邀主角乘月下浮舟共游九霄海市。',
    offlineNarrative:
      '随着萧沉阴谋败露、夜市商盟集体倒戈，沧溟大长老被迫交出星仪大权闭关思过，谢扶光以雷霆手段正式执掌雾隐楼与沧溟商盟新规！庆功夜宴散去，她拉着你溜上云海边缘的月下浮舟，收起从不离身的玉骨折扇轻轻靠在你肩头，声音慵懒而温柔：“以前总觉得江湖太大、人心太冷，一个人走着很累。现在不一样了——等星潮平息，咱们丢下账房和长老，乘着这艘浮舟逛遍九霄三千海市，好不好？”',
    offlineChoices: [
      '揽紧她入怀：“好，这辈子沧溟新主由你来当，陪你逛遍海市由我来办。”',
      '轻刮她鼻尖：“那姐姐以后可再也不能偷偷算计着自己扛事了。”',
    ],
    onTriggerFlags: { xie_heart_unlocked: true },
    factToRecord: '谢扶光成为沧溟新主并在月下浮舟倾心相依，解锁终极羁绊',
  },

  // --- 5. 裴疏影 ---
  {
    id: 'bond_pei_01',
    type: 'romance',
    chapter: 1,
    title: 'RGB 七彩跑马灯重剑黑科技',
    location: '百炼试剑台',
    characterId: 'pei_shuying',
    priority: 86,
    repeatable: false,
    conditions: { minRelation: { pei_shuying: 20 }, forbiddenFlags: ['pei_bond_1_done'] },
    directorBrief: '好感20+在百炼试剑台触发。你给裴疏影设计【RGB 电竞跑马灯星纹】重剑方案，待机呼吸灯、斩击切换七彩霓虹兼当闪光弹，大小姐当场乐疯了！',
    offlineNarrative:
      '百炼试剑台热浪滚滚！裴疏影一记重劈斩断三尺玄铁桩，回身冲你挑眉大笑：“听说你在太素吹牛，说能给本小姐的重剑设计‘挥剑自带七彩神光’的锻造黑科技？”你严肃掏出草图讲解【RGB 电竞跑马灯星纹】：剑脊嵌三色晶石，待机呼吸灯，连击自动切换烈焰红、紫霄紫七彩光浪，夜战还能直接当闪光弹晃瞎敌人！她脑补完画面猛地一拍大腿：“听着离谱得要命，但怎么觉得帅爆了啊！！走！开炉试试！”',
    offlineChoices: [
      '“再配个苏晚星的声控阵纹，一喊大招剑身自动爆灯配音，保证馋哭你哥裴烈！”',
      '“加不加发光阵纹都无所谓，疏影红衣执剑的样子本来就是九霄最耀眼的风景。”',
    ],
    onTriggerFlags: { pei_bond_1_done: true },
    factToRecord: '为裴疏影设计“RGB 跑马灯重剑”黑科技，获封烬火锻庭荣誉首席设计师',
  },
  {
    id: 'bond_pei_02',
    type: 'romance',
    chapter: 2,
    title: '熄灭的地火与傲娇大小姐的隐忍',
    location: '赤炎锻魂殿',
    characterId: 'pei_shuying',
    priority: 91,
    repeatable: false,
    conditions: {
      minRelation: { pei_shuying: 45 },
      requiredFlags: ['pei_bond_1_done'],
      forbiddenFlags: ['pei_bond_2_done'],
    },
    directorBrief: '好感45+在赤炎锻魂殿触发。号称“百年不熄”的祖传星炉火苗仅剩残红，傲娇大小姐终于坦白烬火锻庭地脉枯竭、哥哥裴烈拼命找矿负伤的内情。',
    offlineNarrative:
      '你提着两坛好酒来到赤炎锻魂殿，却惊讶发现平日里热浪奔涌的炼器神殿竟透着刺骨寒意！中央号称“百年不熄”的祖传星炉火苗仅剩最后一点残红。裴疏影独自坐在冰冷锻台边，红衣垂落，在你替她拍开酒坛封泥后终于卸下骄傲盔甲：“……前阵子我天天摆出趾高气昂的样子去太素讨百年星铁旧契，其实是因为锻庭地脉快彻底枯竭了。我哥天天在东荒险境找矿满身暗伤，我也快守不住祖传星炉……可我怕一低头求人，别人就会看轻烬火锻庭。”',
    offlineChoices: [
      '举坛与她重重一碰：“在别人面前怎么傲气都行，在我面前永远不用硬撑！咱们一起重燃地火！”',
      '“星铁旧契本就是四宗同舟共济的誓约！我这就联系太素真人与苏晚星用星阵导流重接灵脉！”',
    ],
    onTriggerFlags: { pei_bond_2_done: true, knows_pei_secret: true },
    factToRecord: '在赤炎锻魂殿得知烬火锻庭地脉枯竭之秘，誓与裴疏影共燃百年星炉',
  },
  {
    id: 'bond_pei_03',
    type: 'romance',
    chapter: 3,
    title: '熔炉双刃：问道与红尘',
    location: '赤炎锻魂殿',
    characterId: 'pei_shuying',
    priority: 95,
    repeatable: false,
    conditions: {
      minRelation: { pei_shuying: 70 },
      requiredFlags: ['pei_bond_2_done'],
      forbiddenFlags: ['pei_heart_unlocked'],
    },
    directorBrief: '好感70+触发。玄冥蛟晶与太素星辉重燃百年星炉，裴疏影亲手锻成流转星辰霓虹阵纹的绝世星铁双剑【红尘】与【问道】定情。',
    offlineNarrative:
      '玄冥蛟晶投入炉心、太素星辉导流接入，百年星炉轰然爆发出万丈赤金烈焰！火光映照着裴疏影明艳肆意的笑颜，她捧出一对刚刚淬火出炉、剑身流转着星辰霓虹阵纹的绝世双剑，郑重将其中一柄递入你掌心：“左边这柄归你，叫【红尘】；右边这柄归我，叫【问道】！不仅真加了你要的发光阵纹，还灌注了本小姐三成剑魂！”她傲娇扬起下巴，耳尖却在火光下悄悄透红：“以后在九霄，谁敢欺负你，先问过本小姐手里的重剑答不答应！”',
    offlineChoices: [
      '当场握住【红尘】把她连人带剑抱进怀里：“这辈子就认你一个烈酒红衣！”',
      '举剑与她【问道】轻碰：“有你的剑魂护着，天塌下来咱们一起劈开！”',
    ],
    onTriggerFlags: { pei_heart_unlocked: true },
    factToRecord: '百年星炉重燃，裴疏影亲锻【红尘】【问道】双剑定情，解锁终极羁绊',
  },

  // --- 6. 云清洛 ---
  {
    id: 'bond_yun_01',
    type: 'romance',
    chapter: 1,
    title: '星盘连不上股市与热搜',
    location: '观星秘阁',
    characterId: 'yun_qingluo',
    priority: 86,
    repeatable: false,
    conditions: { minRelation: { yun_qingluo: 20 }, forbiddenFlags: ['yun_bond_1_done'] },
    directorBrief: '好感20+在观星秘阁触发。主角问云清洛青铜星仪能不能连老家网络热搜和大 A 股市，呆萌认真的司命圣女居然真起卦算了算，结果算出一片幽幽绿光……',
    offlineNarrative:
      '幽微斋观星秘阁水镜澄明，赤足轻立的云清洛宛如水墨仙画。你陪她看了会儿星星，忍不住犯起现代好奇病：“清洛仙子，你这星仪能不能帮我连一下老家热搜，顺便看看今天大 A 股市涨了还是跌了？”万万没想到，极其认真的司命圣女居然真拨了三圈星环，凝神歪头疑惑道：“‘股市’是东荒之外哪一座仙洲的灵脉呀？怎么我起卦感应过去，卦象里一片幽幽绿光、哀鸿遍野……呀，道友你的脸色怎么突然这么苍白？”',
    offlineChoices: [
      '捂心口吐血：“别算了仙子！帮我算算这周末去云崖赌石坊哪块原石藏着星髓吧！”',
      '“管它股市红不红，只要能陪清洛仙子一起看这片星河，我的人生就已经天天涨停板了！”',
    ],
    onTriggerFlags: { yun_bond_1_done: true },
    factToRecord: '在观星秘阁让云清洛替自己用星仪算大A股市算出一片绿光，彼此情愫悄生',
  },
  {
    id: 'bond_yun_02',
    type: 'romance',
    chapter: 2,
    title: '墨影藏经楼的百年死卦',
    location: '墨影藏经楼',
    characterId: 'yun_qingluo',
    priority: 91,
    repeatable: false,
    conditions: {
      minRelation: { yun_qingluo: 45 },
      requiredFlags: ['yun_bond_1_done'],
      forbiddenFlags: ['yun_bond_2_done'],
    },
    directorBrief: '好感45+在墨影藏经楼触发。墨玄子故意留下一卷血印古玉册，揭示历代【司命圣女】星潮大潮日必须燃尽寿元神魂推演天机的残酷祖训。',
    offlineNarrative:
      '墨影藏经楼内，墨玄子意味深长留下一卷封着血印的古玉册。展开的刹那，你如坠冰窟——幽微斋历代【司命圣女】自诞生起便与星仪绑定，每逢百年星潮大潮日，掌教皆须命圣女燃尽全部寿元神魂作引推演天机！而这一代的献祭名录上赫然写着：云清洛！你急冲回孤灯下的秘阁，她望着你攥皱的玉册露出一抹令人心碎的淡笑：“我六岁起便知注定活不过这次星潮，直到卦象里出现你这个‘无命变数’，我才第一次生出私心——我想活下去，想和你一起看看卦象之外的明天。”',
    offlineChoices: [
      '当面把血印命书折成两半握紧她双手：“狗屁燃命死卦我撕了它！我亲手替你改写命盘！”',
      '“拿弟子命换天机算什么名门正派！抢先重铸太素星盘，我带你杀出北境！”',
    ],
    onTriggerFlags: { yun_bond_2_done: true, knows_yun_secret: true },
    factToRecord: '于墨影藏经楼得知司命圣女燃命献祭祖训，撕毁命书誓替云清洛逆天改命',
  },
  {
    id: 'bond_yun_03',
    type: 'romance',
    chapter: 3,
    title: '无命双星：走出既定星轨',
    location: '观星秘阁',
    characterId: 'yun_qingluo',
    priority: 95,
    repeatable: false,
    conditions: {
      minRelation: { yun_qingluo: 70 },
      requiredFlags: ['yun_bond_2_done'],
      forbiddenFlags: ['yun_heart_unlocked'],
    },
    directorBrief: '好感70+触发。折叠屏玉简与太素星脉共振粉碎血色死劫裂纹，星图浮现相依双星，云清洛放下星仪投入主角怀抱。',
    offlineNarrative:
      '在你以折叠屏玉简与太素星脉共振注入青铜星仪后，缠绕在星环之上、象征司命死劫的血色裂纹发出一声清脆玉鸣，彻底碎裂消散！取而代之的，是两颗在浩瀚星图中紧紧相依、并肩旋转的全新银色双星！云清洛第一次真正放下从未离手的青铜星仪，赤足踩过星光水镜投入你怀抱，眉眼弯起前所未有的温柔弧度：“原来我苦苦等了十八年的天外变数，从来不是为了拯救幽微斋的天机——只是为了让我遇见你。”',
    offlineChoices: [
      '十指紧扣拥她入怀：“此后天机不管，人间灯火我陪你一盏盏看遍。”',
      '轻吻她眉间星印：“天命若敢再拦，我替你连九霄星轨一并斩断。”',
    ],
    onTriggerFlags: { yun_heart_unlocked: true },
    factToRecord: '粉碎司命死劫星纹结成无命双星，云清洛倾心相依解锁终极羁绊',
  },

  // --- 7. 慕容绯 ---
  {
    id: 'bond_murong_01',
    type: 'romance',
    chapter: 1,
    title: '夜市抓包：糖葫芦与魔宫免费空调',
    location: '云崖夜市',
    characterId: 'murong_fei',
    priority: 86,
    repeatable: false,
    conditions: { minRelation: { murong_fei: 20 }, forbiddenFlags: ['murong_bond_1_done'] },
    directorBrief: '好感20+在云崖夜市触发。主角精准抓包裹着鎏金斗篷、正在跟摊主认真交代“多裹一层焦糖、不要山楂籽”的绯月少宫主慕容绯。',
    offlineNarrative:
      '华灯初上，你在云崖夜市偏僻巷口精准抓包了一位裹着黑红鎏金斗篷、正跟糖葫芦摊主认真交代“多裹一层焦糖、不要山楂籽”的魔道大佬！听见你憋笑的咳嗽声，慕容绯浑身一僵，眼尾朱砂泪痣闪着羞恼红光，指尖腾起魔焰：“小道士鬼鬼祟祟看什么——信不信本宫把你抓回绯月魔宫天天端茶倒水？！”你扫了眼她手里已经咬掉两颗的大糖葫芦摊手：“令正道闻风丧胆的绯月少宫主，秘密武器就是夜市两文钱一串的糖葫芦啊？”',
    offlineChoices: [
      '递上刚买好的加长版桂花蜜糖葫芦：“抓我回魔宫也行，少宫主先尝尝这串更脆更甜的！”',
      '“老实说，少宫主乔装逛正道夜市，是不是嫌绯月大殿太阴森，专程来蹭人间烟火气的？”',
    ],
    onTriggerFlags: { murong_bond_1_done: true },
    factToRecord: '云崖夜市抓包绯月少宫主慕容绯偷买无籽焦糖糖葫芦，傲娇反差萌瞬间拉近距离',
  },
  {
    id: 'bond_murong_02',
    type: 'romance',
    chapter: 2,
    title: '血月秘坛的宫变暗杀',
    location: '绯月大殿',
    characterId: 'murong_fei',
    priority: 91,
    repeatable: false,
    conditions: {
      minRelation: { murong_fei: 45 },
      requiredFlags: ['murong_bond_1_done'],
      forbiddenFlags: ['murong_bond_2_done'],
    },
    directorBrief: '好感45+在绯月大殿触发。绯月二长老勾结萧沉发动宫变，主角收血渍飞书后单枪匹马闯入魔宫替左肩负伤的慕容绯挡刀镇场。',
    offlineNarrative:
      '收到沾血绯月飞书后你连夜御剑奔赴赤渊绯月魔宫，刚破窗冲入绯月大殿，便见殿内魔焰四溅！王座台阶上，左肩负伤的慕容绯黑红长裙染血，正冷笑俯视勾结萧沉发动宫变的二长老叛军。眼看敌众蜂拥而上，你长剑出鞘稳稳落在她身前！向来嚣张的少宫主瞬间红了眼尾：“笨蛋小道士！发飞书只是让你小心萧沉暗算，谁让你孤身闯进魔宫替我挡刀的？！被太素真人知道了你会被四宗联合通缉的！”',
    offlineChoices: [
      '把她护在身后灿烂一笑：“什么正魔不两立？敢动我罩着的人，天王老子来了也照砍不误！”',
      '“别慌，进来前我用玉简群发了百份二长老私吞军饷的留影账本，外面魔宫卫队已经反水堵门了！”',
    ],
    onTriggerFlags: { murong_bond_2_done: true, knows_murong_secret: true },
    factToRecord: '单枪匹马闯入绯月大殿力挽宫变、替慕容绯挡刀平叛',
  },
  {
    id: 'bond_murong_03',
    type: 'romance',
    chapter: 3,
    title: '红尘入魔：少宫主的专属盖章',
    location: '血月秘坛',
    characterId: 'murong_fei',
    priority: 95,
    repeatable: false,
    conditions: {
      minRelation: { murong_fei: 70 },
      requiredFlags: ['murong_bond_2_done'],
      forbiddenFlags: ['murong_heart_unlocked'],
    },
    directorBrief: '好感70+在血月秘坛触发。叛党伏诛后，慕容绯亲手替主角包扎伤口，在血月古祭坛以绯月印章霸道宣告此生只护你一人。',
    offlineNarrative:
      '叛党尽数伏诛，慕容绯以铁血手段坐稳绯月少宫主之位，切断了魔宫与萧沉的一切暗线。血月悬空的古祭坛上，她褪去满身凌厉杀气，亲手替你包扎手臂擦伤，随后故意板着脸勾起你下巴，自己耳根却先红到了朱砂泪痣：“听清楚了小道士！以后每次逛夜市必须叫我，糖葫芦每次买两串，而且不许再帮别的女人挡刀！你是我慕容绯盖过血月印章的人——正道不敢保你我保你，天道敢动你，本宫陪你掀了这片天！”',
    offlineChoices: [
      '揽住她腰身笑道：“正道魔道我都无所谓，只要身边是你，血月印章我认一辈子。”',
      '掏出两串糖葫芦递到她唇边：“遵命少宫主！先吃颗甜的，天塌了我扛。”',
    ],
    onTriggerFlags: { murong_heart_unlocked: true },
    factToRecord: '在血月秘坛接受慕容绯的血月印章霸道告白，解锁终极羁绊',
  },
];
