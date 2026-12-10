import type { CharacterId, MoodType, SceneId, XiuxianSaveState } from '../types';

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
    | 'banquet_oath';
  label: string;
  desc: string;
  apCost: number;
  highlightForAction?: string;
}

export interface MapSceneDef {
  id: SceneId;
  name: string;
  subtitle: string;
  bgUrl: string;
  locationLabel: string;
  residents: CharacterId[];
  defaultSpeaker: CharacterId;
  quickTag: string;
  actions: SceneActionDef[];
}

export const MAP_SCENES: MapSceneDef[] = [
  {
    id: 'taisu_terrace',
    name: '太素星台',
    subtitle: '悬崖古殿与巨型黄金星盘，宗门中枢所在',
    bgUrl: './assets/games/wendao-hongchen/bg_taisu_terrace.webp',
    locationLabel: '太素星台',
    residents: ['shen_yanqiu', 'yun_qingluo', 'taisu_zhenren'],
    defaultSpeaker: 'shen_yanqiu',
    quickTag: '主线中枢 · 观星打坐',
    actions: [
      { id: 'meditate', label: '观星挂机打坐', desc: '消耗 1 精力，修为大涨 + 稳固心境', apCost: 1 },
      { id: 'date_chat', label: '找人唠嗑整活', desc: '消耗 1 精力，与当值红颜互动涨好感', apCost: 1 },
      { id: 'banquet_oath', label: '星台盛会 / 誓约', desc: '触发星台大典或道侣结契仪式', apCost: 0 },
    ],
  },
  {
    id: 'herb_garden',
    name: '百草悬圃',
    subtitle: '云雾仙药圃与白玉小径，姜知微的快乐老家',
    bgUrl: './assets/games/wendao-hongchen/bg_herb_garden.webp',
    locationLabel: '百草悬圃',
    residents: ['jiang_zhiwei', 'pei_shuying'],
    defaultSpeaker: 'jiang_zhiwei',
    quickTag: '采摘灵草 · 科学炼丹',
    actions: [
      { id: 'gather_herb', label: '采摘星露草', desc: '消耗 1 精力，采集灵草并获赠灵石', apCost: 1 },
      { id: 'refine_pill', label: '手冲科学炼丹', desc: '消耗 1 精力，炼制星露凝气丹（必成）', apCost: 1 },
      { id: 'date_chat', label: '陪师妹摸鱼喝茶', desc: '消耗 1 精力，姜知微/裴疏影好感飙升', apCost: 1 },
    ],
  },
  {
    id: 'mirage_market',
    name: '云崖夜市',
    subtitle: '灯火璀璨的仙侠步行街，坊市淘宝与情报集散地',
    bgUrl: './assets/games/wendao-hongchen/bg_mirage_market.webp',
    locationLabel: '云崖夜市',
    residents: ['xie_fuguang', 'jiu_niang'],
    defaultSpeaker: 'xie_fuguang',
    quickTag: '坊市砍价 · 暗访情报',
    actions: [
      { id: 'open_shop', label: '逛坊市砍价淘宝', desc: '买丹药、女主最爱礼物（不耗精力）', apCost: 0 },
      { id: 'investigate_market', label: '暗访黑市情报', desc: '消耗 1 精力，挖八卦/查内鬼+赚外快', apCost: 1 },
      { id: 'date_chat', label: '和谢扶光聊风投', desc: '消耗 1 精力，互动飙好感', apCost: 1 },
    ],
  },
  {
    id: 'snow_sword_peak',
    name: '剑雪峰',
    subtitle: '万仞飞雪绝壁，高冷剑仙沈砚秋独处练剑之地',
    bgUrl: './assets/games/wendao-hongchen/bg_snow_sword_peak.webp',
    locationLabel: '剑雪峰',
    residents: ['shen_yanqiu', 'lu_hanzhou'],
    defaultSpeaker: 'shen_yanqiu',
    quickTag: '剑意试炼 · 雪夜约会',
    actions: [
      { id: 'sword_practice', label: '雪崖练剑悟道', desc: '消耗 1 精力，修为与剑意大涨', apCost: 1 },
      { id: 'date_chat', label: '逗高冷师姐破功', desc: '消耗 1 精力，沈砚秋好感大涨', apCost: 1 },
      { id: 'banquet_oath', label: '雪峰山海誓约', desc: '与心仪红颜许诺结契，解锁合击', apCost: 0 },
    ],
  },
  {
    id: 'battle_arena',
    name: '演武场',
    subtitle: '星海盘龙浮空擂台，讨妖悬赏与终极屠龙战场',
    bgUrl: './assets/games/wendao-hongchen/bg_battle_arena.webp',
    locationLabel: '演武场',
    residents: ['pei_shuying', 'yun_qingluo'],
    defaultSpeaker: 'pei_shuying',
    quickTag: '编队讨妖 · 终极屠龙',
    actions: [
      { id: 'open_arena', label: '开启讨妖悬赏', desc: '自由编队 + 支持自动战斗与2倍速', apCost: 0 },
      { id: 'sword_practice', label: '擂台热身切磋', desc: '消耗 1 精力，磨炼斗法手感涨修为', apCost: 1 },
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

export interface QuestChoiceOption {
  styleTag: '正经修仙' | '现代整活' | '嘴甜撩人';
  label: string;
  reply: string;
  mood: MoodType;
  relationBonus?: number;
  alignmentKey?: 'righteous' | 'cunning' | 'romantic';
}

export interface MainQuestStepDef {
  index: number; // 0 ~ 11
  act: number;   // 1 ~ 4
  actTitle: string;
  title: string;
  introScene: SceneId;
  introSpeaker: CharacterId;
  introMood: MoodType;
  introNarrative: string;
  introChoices: [QuestChoiceOption, QuestChoiceOption, QuestChoiceOption];

  objectiveSummary: string;
  targetScene: SceneId;
  highlightAction?: SceneActionDef['id'];
  targetEncounterId?: string;
  checkCompleted: (save: XiuxianSaveState) => boolean;

  turnInScene: SceneId;
  turnInSpeaker: CharacterId;
  turnInMood: MoodType;
  turnInNarrative: string;
  rewards: {
    cultivation: number;
    spiritStones: number;
    itemId?: string;
    relationBonus?: Partial<Record<CharacterId, number>>;
    flag?: string;
  };
}

export const MAIN_QUEST_STEPS: MainQuestStepDef[] = [
  // ==================== 第一幕：初入星阁 ====================
  {
    index: 0,
    act: 1,
    actTitle: '第一幕 · 社畜魂穿修仙界',
    title: '初登星台：醒醒，该干活了',
    introScene: 'taisu_terrace',
    introSpeaker: 'shen_yanqiu',
    introMood: 'surprised',
    introNarrative:
      '你昨晚熬夜改完 PPT 刚闭眼，再一睁眼竟站在云海悬崖的黄金巨型星盘前，怀里还揣着块长得像“折叠屏手机”的传音玉简。面前一位冷若冰霜的白蓝衣剑仙正皱眉打量你：“新来的外门弟子？发什么呆——星盘灵脉今夜躁动，立刻去【百草悬圃】采一株星露草回来救急。”',
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“师姐，刚入职就派急单，这算加班给双倍灵石吗？”',
        reply: '沈砚秋愣了半秒，眼尾微抽，硬生生把剑按回鞘里：“……什么‘加斑’？采回来给你多记一份功德，再贫嘴就去扫三天星台。”',
        mood: 'angry',
        relationBonus: 5,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“谨遵师姐法旨，我这就去百草悬圃采药！”',
        reply: '沈砚秋微微颔首，神色缓和三分：“倒还算机灵。悬圃在东侧云崖，姜师妹就在那里。”',
        mood: 'neutral',
        relationBonus: 4,
        alignmentKey: 'righteous',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“哇，这穿越画质也太顶了！师姐放心，你的事我包办！”',
        reply: '沈砚秋耳尖微不可察地泛起一丝淡红，别过脸去：“胡言乱语什么……速去速回。”',
        mood: 'shy',
        relationBonus: 6,
        alignmentKey: 'romantic',
      },
    ],
    objectiveSummary: '前往「百草悬圃」，点击【采摘星露草】获取灵草',
    targetScene: 'herb_garden',
    highlightAction: 'gather_herb',
    checkCompleted: (s) => Boolean(s.worldFlags.q1_herb_gathered),
    turnInScene: 'herb_garden',
    turnInSpeaker: 'jiang_zhiwei',
    turnInMood: 'happy',
    turnInNarrative:
      '刚拔起一株发光的星露草，花丛里冒出一位甜笑少女：“呀！你就是新来的穿越——啊不是，新来的师弟吧？我是姜知微！生草直接交上去效果减半，不如我教你现场炼成丹药，沈师姐肯定夸你！”',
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
    introSpeaker: 'jiang_zhiwei',
    introMood: 'happy',
    introNarrative:
      '姜知微搬出一尊青铜小丹炉，满眼期待：“普通弟子炼丹动不动炸炉成黑炭，你来试试控火！记住，火候要稳、药材要准——” 你一看丹炉刻度：“这不就是带温控的手冲咖啡壶嘛！”',
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“放心，我按 92 度水温、闷蒸三十秒的手法控火！”',
        reply: '姜知微眼睛瞪得圆圆的：“九十二度是什么古法秘诀？听起来好厉害的样子！快开炉！”',
        mood: 'surprised',
        relationBonus: 6,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“多谢姜师姐指点，我凝神静气慢慢炼！”',
        reply: '姜知微笑弯了眼：“嗯嗯，我就在旁边替你看着火候！”',
        mood: 'happy',
        relationBonus: 4,
        alignmentKey: 'righteous',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“有这么可爱的师姐手把手教，我就是炸炉都开心！”',
        reply: '姜知微脸颊一红，轻轻拍了下丹炉：“哎呀别乱说，真炸了炉子我就把你熏成小花猫！”',
        mood: 'shy',
        relationBonus: 7,
        alignmentKey: 'romantic',
      },
    ],
    objectiveSummary: '在「百草悬圃」点击【手冲科学炼丹】炼成 1 枚丹药',
    targetScene: 'herb_garden',
    highlightAction: 'refine_pill',
    checkCompleted: (s) => Boolean(s.worldFlags.q2_pill_refined),
    turnInScene: 'taisu_terrace',
    turnInSpeaker: 'shen_yanqiu',
    turnInMood: 'surprised',
    turnInNarrative:
      '你把晶莹透亮的星露凝气丹递给沈砚秋，她闻了闻丹香竟罕见地露出一丝赞许：“成色极佳……不过你这炼丹手法闻所未闻。对了，刚接到密报，山下【云崖夜市】混进了来历不明的妖气商贩，你去坊市买份物资顺便打探一下。”',
    rewards: {
      cultivation: 35,
      spiritStones: 60,
      itemId: 'ningxing_tea',
      relationBonus: { shen_yanqiu: 6, jiang_zhiwei: 6 },
      flag: 'q2_done',
    },
  },
  {
    index: 2,
    act: 1,
    actTitle: '第一幕 · 社畜魂穿修仙界',
    title: '夜市风声：拼夕夕砍价震惊修仙界',
    introScene: 'mirage_market',
    introSpeaker: 'xie_fuguang',
    introMood: 'happy',
    introNarrative:
      '华灯初上的云崖夜市热闹非凡。你刚打算在摊位前砍个价，身后摇扇轻笑响起——一位紫金锦袍的绝美女子倚在灯笼下：“哟，这位小道友张口就是‘帮我砍一刀、全场包邮’，倒比这整条街的掌柜都有趣。我是谢扶光，先去坊市淘件东西试试手气？”',
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“谢姑娘，我看你骨骼惊奇，咱俩合伙搞个修仙界直播带货？”',
        reply: '谢扶光笑得花枝乱颤，折扇轻点你肩头：“‘带货’这词新鲜！回头真有大买卖，少不了你的分红。”',
        mood: 'happy',
        relationBonus: 7,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“这满街花灯加起来，都不及谢姑娘眼底一分星光。”',
        reply: '谢扶光挑眉轻笑，眼波流转：“嘴这么甜，怕不是专门来骗姐姐打折的吧？”',
        mood: 'shy',
        relationBonus: 6,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '正经修仙',
        label: '“幸会谢姑娘，我先去坊市购置些丹药与赠礼。”',
        reply: '谢扶光颔首一笑：“去吧，挑件好东西，待会儿我有要事同你说。”',
        mood: 'neutral',
        relationBonus: 4,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '在「云崖夜市」点击【逛坊市砍价淘宝】，任意购买 1 件物品',
    targetScene: 'mirage_market',
    highlightAction: 'open_shop',
    checkCompleted: (s) => Boolean(s.worldFlags.q3_bought_item),
    turnInScene: 'mirage_market',
    turnInSpeaker: 'xie_fuguang',
    turnInMood: 'worried',
    turnInNarrative:
      '你刚买完东西，谢扶光凑近压低声音：“方才那群霜尾妖狼已经溜到宗门外山了，沈砚秋正准备在【演武场】带队清剿。快回去露一手，记住——演武场可以拉上红颜组队，还能开自动战斗省心！”',
    rewards: {
      cultivation: 40,
      spiritStones: 55,
      relationBonus: { xie_fuguang: 8 },
      flag: 'q3_done',
    },
  },
  {
    index: 3,
    act: 1,
    actTitle: '第一幕 · 社畜魂穿修仙界',
    title: '演武初试：带着高冷师姐刷新手本',
    introScene: 'battle_arena',
    introSpeaker: 'shen_yanqiu',
    introMood: 'neutral',
    introNarrative:
      '星海盘龙擂台风声猎猎，几头眼冒青光的妖狼正龇牙咧嘴。沈砚秋长剑出鞘半寸，侧眸看你：“别光靠嘴皮子，这一战我与你并肩。在【演武场】点开讨妖悬赏，选好助战伙伴，拿下「云崖星煞妖狼」。”',
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“师姐你在前面扛输出，我在后面喊 666 顺便补刀！”',
        reply: '沈砚秋唇角竟微微扬起一丝弧度：“……站我身后也无妨，别真被狼咬着衣角。”',
        mood: 'happy',
        relationBonus: 6,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“区区妖狼，看我与师姐联手一举荡平！”',
        reply: '沈砚秋目光清冽：“好气魄，出手吧！”',
        mood: 'neutral',
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“为了在师姐面前帅一把，今天这狼王我必秒杀！”',
        reply: '沈砚秋轻哼一声，握剑的手却稳稳护在你身侧：“少贫嘴，莫受伤。”',
        mood: 'shy',
        relationBonus: 6,
        alignmentKey: 'romantic',
      },
    ],
    objectiveSummary: '在「演武场」编队挑战并击败【云崖星煞妖狼】',
    targetScene: 'battle_arena',
    highlightAction: 'open_arena',
    targetEncounterId: 'cliff_wolf',
    checkCompleted: (s) => Boolean(s.worldFlags.defeated_cliff_wolf),
    turnInScene: 'taisu_terrace',
    turnInSpeaker: 'yun_qingluo',
    turnInMood: 'happy',
    turnInNarrative:
      '凯旋归来，观星司圣女云清洛手捧星仪迎上来轻笑：“你的星轨变亮了呢！不过外门炼气初期还是太脆，观星大典快到了——快把修为攒满，点击顶部发光的【突破】按钮晋入「炼气中期」吧！”',
    rewards: {
      cultivation: 55,
      spiritStones: 80,
      itemId: 'ningqi_pill',
      relationBonus: { shen_yanqiu: 8, yun_qingluo: 8 },
      flag: 'q4_done',
    },
  },

  // ==================== 第二幕：红尘试炼 ====================
  {
    index: 4,
    act: 2,
    actTitle: '第二幕 · 破境撩妹两不误',
    title: '凝气破境：修仙界的第一次升职加薪',
    introScene: 'taisu_terrace',
    introSpeaker: 'yun_qingluo',
    introMood: 'happy',
    introNarrative:
      '云清洛眨着星眸提醒你：“打坐、吃纳戒里的凝气丹、或者去剑雪峰练剑都能飞速涨修为！只要顶部修为条达到 100%，点一下发光的【突破小阶】就能晋入「炼气中期」，战力直接涨一大截哦。”',
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“懂了，这就是修仙界转正定级！我马上卷到炼气中期！”',
        reply: '云清洛掩唇轻笑：“你的用词总是这么奇妙，连星仪都跟着闪个不停呢。”',
        mood: 'happy',
        relationBonus: 6,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“多谢清洛仙子提点，我这就去稳固灵脉、冲击炼气中期！”',
        reply: '云清洛温柔点头：“我为你护法，加油。”',
        mood: 'neutral',
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“为了早点配得上和清洛仙子一起看星星，今天必须突破！”',
        reply: '云清洛微微垂眸，星仪光辉映红了她的脸颊：“那……我在星台等你。”',
        mood: 'shy',
        relationBonus: 7,
        alignmentKey: 'romantic',
      },
    ],
    objectiveSummary: '通过打坐/吃丹药攒满修为，点击顶部【突破】晋升至「炼气中期」或更高',
    targetScene: 'taisu_terrace',
    highlightAction: 'meditate',
    checkCompleted: (s) => s.player.realmIndex > 0 || s.player.realmStage >= 1,
    turnInScene: 'snow_sword_peak',
    turnInSpeaker: 'shen_yanqiu',
    turnInMood: 'happy',
    turnInNarrative:
      '灵气冲破关隘的瞬间，整座太素星台灵光大作！沈砚秋在剑雪峰远远望着你，难得露出笑意：“这么快就破境了？观星大典将近，你倒也别整天闷头修炼——多去陪心仪的同门聊聊、送点她喜欢的小礼物吧。”',
    rewards: {
      cultivation: 45,
      spiritStones: 90,
      itemId: 'frost_lotus',
      relationBonus: { yun_qingluo: 6, shen_yanqiu: 6 },
      flag: 'q5_done',
    },
  },
  {
    index: 5,
    act: 2,
    actTitle: '第二幕 · 破境撩妹两不误',
    title: '红颜结缘：攻略第一位红颜知己',
    introScene: 'snow_sword_peak',
    introSpeaker: 'pei_shuying',
    introMood: 'happy',
    introNarrative:
      '英姿飒爽的剑门师姐裴疏影抱剑路过，调侃道：“哟，听说咱宗门新来的穿越奇才把沈师姐和姜师妹都逗乐了？光会打架可不行，去挑一位你最心仪的红颜，互动或赠礼把好感刷到 **30**，说不定能解锁她为你换上的新衣服呢！”',
    introChoices: [
      {
        styleTag: '嘴甜撩人',
        label: '“疏影师姐这么飒，要不我就先从攻略你开始？”',
        reply: '裴疏影大笑一声，拍得你肩膀一沉：“有眼光！只要你剑法别输给我，姐随时欢迎！”',
        mood: 'happy',
        relationBonus: 8,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '现代整活',
        label: '“小孩子才做选择，作为穿越者我全都要当好朋友！”',
        reply: '裴疏影翻了个好看的白眼：“野心不小，小心哪天修罗场翻车，我可不救你。”',
        mood: 'surprised',
        relationBonus: 5,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“红尘炼心也是修行，我这就去寻有缘之人！”',
        reply: '裴疏影点点头：“去吧，夜市里也能买到她们最喜欢的礼物。”',
        mood: 'neutral',
        relationBonus: 4,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '通过场景互动或赠礼，使任意一位女主好感度达到 30 以上',
    targetScene: 'snow_sword_peak',
    highlightAction: 'date_chat',
    checkCompleted: (s) =>
      (['shen_yanqiu', 'jiang_zhiwei', 'xie_fuguang', 'pei_shuying', 'yun_qingluo'] as CharacterId[]).some(
        (id) => (s.characters[id]?.relation ?? 0) >= 30,
      ),
    turnInScene: 'herb_garden',
    turnInSpeaker: 'jiang_zhiwei',
    turnInMood: 'worried',
    turnInNarrative:
      '刚和红颜升温感情，百草悬圃突然冲天燃起诡异的青色妖火！姜知微急得直跺脚：“不好了！一只百年【赤炎九尾狐】趁夜溜进药园，抢走了星髓玉盒往演武场外逃了，快带人拦住它！”',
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
    introScene: 'battle_arena',
    introSpeaker: 'jiang_zhiwei',
    introMood: 'worried',
    introNarrative:
      '迷雾竹林尽头，九尾赤狐妖舔着爪子冷笑：“区区人类小修，也敢来抢本座的星髓？” 你盯着它蓬松的大尾巴脱口而出：“不是，哥们你这九条尾巴洗一次头得用半瓶海飞丝吧？毛躁成这样还不护发！” 九尾狐当场血压拉满炸毛了！',
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“别气别气，打赢了我就送你一瓶百草悬圃特制护发灵露！”',
        reply: '姜知微憋笑憋得肩膀发抖：“师弟你怎么连大妖都敢吐槽啊！快上，我给你加血！”',
        mood: 'happy',
        relationBonus: 6,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“孽畜休得放肆，交出星髓玉盒！”',
        reply: '姜知微攥紧药囊：“大家小心它的狐火推条，一起上！”',
        mood: 'worried',
        relationBonus: 4,
        alignmentKey: 'righteous',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“知微站我后面，这只大狐狸皮毛不错，打完给你做围脖！”',
        reply: '姜知微又羞又笑：“哪有拿大妖做围脖的呀，你自己千万小心！”',
        mood: 'shy',
        relationBonus: 7,
        alignmentKey: 'romantic',
      },
    ],
    objectiveSummary: '在「演武场」编队击败【迷雾竹林 · 九尾赤狐妖】',
    targetScene: 'battle_arena',
    highlightAction: 'open_arena',
    targetEncounterId: 'bamboo_fox_demon',
    checkCompleted: (s) => Boolean(s.worldFlags.subdued_nine_tail_fox),
    turnInScene: 'mirage_market',
    turnInSpeaker: 'xie_fuguang',
    turnInMood: 'surprised',
    turnInNarrative:
      '打跑九尾妖狐后，你在星髓盒底摸出半张盖着黑市火漆印的密信！谢扶光眼神骤冷：“这印记来自云崖夜市暗巷——宗门里有人跟妖兽里应外合！走，跟我去【云崖夜市】暗访查个水落石出。”',
    rewards: {
      cultivation: 80,
      spiritStones: 120,
      itemId: 'mirage_jade',
      relationBonus: { jiang_zhiwei: 10, xie_fuguang: 6 },
      flag: 'q7_done',
    },
  },

  // ==================== 第三幕：暗涌惊变 ====================
  {
    index: 7,
    act: 3,
    actTitle: '第三幕 · 剧本杀抓内鬼与盛装夜宴',
    title: '夜市追赃：修仙界剧本杀开局',
    introScene: 'mirage_market',
    introSpeaker: 'xie_fuguang',
    introMood: 'neutral',
    introNarrative:
      '云崖夜市灯影交错。谢扶光轻摇折扇：“对方很狡猾，直接硬闯会打草惊蛇。” 你大手一挥：“这我在行啊，玩过一百局剧本杀！你在门口假装查账，我进去【暗访黑市情报】套他话！”',
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“懂了，我假装自己是甲方大客户去谈百亿灵石项目！”',
        reply: '谢扶光笑得直捂嘴：“就凭你这张能把死人说活的嘴，他们不吐实话都难。”',
        mood: 'happy',
        relationBonus: 7,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“事不宜迟，我这就潜入暗巷搜集确凿证据。”',
        reply: '谢扶光点头：“我在茶楼接应你，有异动立刻发传音玉简。”',
        mood: 'neutral',
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“查完这案子，谢老板是不是得请我去醉仙楼吃顿大的？”',
        reply: '谢扶光眼波含笑：“行啊，你要真揪出内鬼，姐姐亲自下厨都行。”',
        mood: 'shy',
        relationBonus: 8,
        alignmentKey: 'romantic',
      },
    ],
    objectiveSummary: '在「云崖夜市」点击【暗访黑市情报】查明幕后黑手',
    targetScene: 'mirage_market',
    highlightAction: 'investigate_market',
    checkCompleted: (s) => Boolean(s.worldFlags.q8_intel_found),
    turnInScene: 'taisu_terrace',
    turnInSpeaker: 'yun_qingluo',
    turnInMood: 'surprised',
    turnInNarrative:
      '你顺藤摸瓜锁定了幕后黑手竟打算在观星大典夜宴上引爆星潮！回到【太素星台】，云清洛与沈砚秋已经换上流光溢彩的盛装礼服等你，准备在星灯大典上将计就计！',
    rewards: {
      cultivation: 95,
      spiritStones: 140,
      itemId: 'ningxing_dew',
      relationBonus: { xie_fuguang: 10, yun_qingluo: 6 },
      flag: 'q8_done',
    },
  },
  {
    index: 8,
    act: 3,
    actTitle: '第三幕 · 剧本杀抓内鬼与盛装夜宴',
    title: '星灯夜宴：盛装赴宴与筑基破境',
    introScene: 'taisu_terrace',
    introSpeaker: 'shen_yanqiu',
    introMood: 'shy',
    introNarrative:
      '万盏星灯悬于云海之上，沈砚秋难得换下素白剑袍，一袭鎏金雪纱盛装美得令人移不开眼。她轻咳一声别过头：“大典在即，星潮灵力正是最浓郁之时——在星台点击【星台盛会 / 誓约】完成大典抉择，同时争取早日突破【筑基期】！”',
    introChoices: [
      {
        styleTag: '嘴甜撩人',
        label: '“师姐今天这身礼服杀伤力太强，我的血条直接见底了！”',
        reply: '沈砚秋脸颊飞红，忍不住轻笑出声：“……就你整天满嘴奇怪话。不过，谢谢。”',
        mood: 'shy',
        relationBonus: 10,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '现代整活',
        label: '“这大典排面堪比仙界跨年晚会，今晚我必拿下全场 MVP！”',
        reply: '沈砚秋无奈摇头却带着笑：“虽不懂什么是‘艾姆维皮’，但今晚确实要靠你。”',
        mood: 'happy',
        relationBonus: 6,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“定不负宗门所托，护星台周全！”',
        reply: '沈砚秋神色肃然点头：“好，星灯已起，请入席。”',
        mood: 'neutral',
        relationBonus: 6,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '在「太素星台」点击【星台盛会 / 誓约】完成星灯大典仪程',
    targetScene: 'taisu_terrace',
    highlightAction: 'banquet_oath',
    checkCompleted: (s) => Boolean(s.worldFlags.q9_banquet_done),
    turnInScene: 'taisu_terrace',
    turnInSpeaker: 'pei_shuying',
    turnInMood: 'angry',
    turnInNarrative:
      '星灯夜宴刚刚落幕，轰隆巨响震动云崖！寒潭封印被内鬼暗中撕裂，一头紫雷缠身的【玄冥黑蛟】腾空而出直扑山门！裴疏影拔剑大喝：“来得正好！走，去【演武场】把这条泥鳅炖了！”',
    rewards: {
      cultivation: 130,
      spiritStones: 180,
      itemId: 'ningxing_dew',
      relationBonus: { shen_yanqiu: 8, pei_shuying: 8 },
      flag: 'q9_done',
    },
  },
  {
    index: 9,
    act: 3,
    actTitle: '第三幕 · 剧本杀抓内鬼与盛装夜宴',
    title: '镇海斩蛟：雷电大黑蛟的降维打击',
    introScene: 'battle_arena',
    introSpeaker: 'pei_shuying',
    introMood: 'happy',
    introNarrative:
      '玄冥黑蛟在云海中狂吼，紫雷滚滚。你抬头大喊：“喂，大黑泥鳅！你这闪电带不带快充协议啊，我怀里的传音玉简正好快没电了！” 黑蛟气得蛟须倒竖，一尾巴扫了过来！',
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“兄弟们开 2 倍速集火，打完回去吃全蛟宴！”',
        reply: '裴疏影朗声大笑：“哈哈哈！全蛟宴听着不错，今晚我来掌勺！”',
        mood: 'happy',
        relationBonus: 7,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“阵型散开，注意留鬼火放奥义破它护甲！”',
        reply: '裴疏影赞许道：“临危不乱，大将之风！”',
        mood: 'neutral',
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“有疏影和各位仙子在身边，区区黑蛟连热身都算不上！”',
        reply: '裴疏影嘴角上扬：“少贫嘴，看剑！”',
        mood: 'shy',
        relationBonus: 7,
        alignmentKey: 'romantic',
      },
    ],
    objectiveSummary: '在「演武场」编队击败【寒潭秘境 · 玄冥黑蛟】',
    targetScene: 'battle_arena',
    highlightAction: 'open_arena',
    targetEncounterId: 'abyss_flood_dragon',
    checkCompleted: (s) => Boolean(s.worldFlags.slain_abyss_flood_dragon),
    turnInScene: 'snow_sword_peak',
    turnInSpeaker: 'shen_yanqiu',
    turnInMood: 'shy',
    turnInNarrative:
      '黑蛟伏诛，九霄星渊深处却传来更古老威严的龙吟——真正的【太古星渊苍龙】苏醒了，唯有通过苍龙试炼才能彻底平息星潮。决战前夜，沈砚秋在雪峰下轻声唤你：“大战前……你愿不愿去【剑雪峰】与心仪之人许下山海誓约？”',
    rewards: {
      cultivation: 160,
      spiritStones: 220,
      itemId: 'snow_tassel',
      relationBonus: { pei_shuying: 10, shen_yanqiu: 8 },
      flag: 'q10_done',
    },
  },

  // ==================== 第四幕：问道苍穹 ====================
  {
    index: 10,
    act: 4,
    actTitle: '第四幕 · 山海同契与终局屠龙',
    title: '山海同契：决战前夜的终极告白',
    introScene: 'snow_sword_peak',
    introSpeaker: 'shen_yanqiu',
    introMood: 'shy',
    introNarrative:
      '雪花无声飘落剑雪峰，月光温柔洒在古剑台上。一路并肩走来，你从满嘴骚话的现代穿越菜鸟，已经成长为足以撑起太素观星阁的传奇修士。此刻在【剑雪峰】点击【雪峰山海誓约】，与好感最高的红颜正式结为道侣，解锁终极道侣助战 Buff！',
    introChoices: [
      {
        styleTag: '嘴甜撩人',
        label: '“穿越到这个世界最赚的事，不是修仙，而是遇见了你。”',
        reply: '她眸光微颤，轻轻握住你的手：“……那明日之战，无论天龙多强，我都与你寸步不离。”',
        mood: 'shy',
        relationBonus: 15,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '现代整活',
        label: '“签完这份‘无限期道侣合同’，咱俩以后可就不兴跳槽了啊！”',
        reply: '她破涕为笑，轻轻敲了下你的额头：“好，签一辈子，绝不反悔。”',
        mood: 'happy',
        relationBonus: 12,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“山海为证，星轨为媒，此生道途与卿共赴！”',
        reply: '她郑重颔首，眼中星光璀璨：“生死相托，不负此约。”',
        mood: 'happy',
        relationBonus: 12,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '在「剑雪峰」点击【雪峰山海誓约】与羁绊最深的红颜结契',
    targetScene: 'snow_sword_peak',
    highlightAction: 'banquet_oath',
    checkCompleted: (s) => Boolean(s.worldFlags.q11_oath_done),
    turnInScene: 'battle_arena',
    turnInSpeaker: 'yun_qingluo',
    turnInMood: 'surprised',
    turnInNarrative:
      '山海契成，九霄云海瞬间裂开万丈金光！盘踞星海的【太古星渊苍龙】降临演武场，龙威震彻天地：“凡尘异界来客，若能接住本座九霄龙息，这太素星盘便归你执掌！” 终极决战，一触即发！',
    rewards: {
      cultivation: 200,
      spiritStones: 300,
      itemId: 'ningxing_dew',
      relationBonus: { shen_yanqiu: 10, jiang_zhiwei: 10, xie_fuguang: 10, pei_shuying: 10, yun_qingluo: 10 },
      flag: 'q11_done',
    },
  },
  {
    index: 11,
    act: 4,
    actTitle: '第四幕 · 山海同契与终局屠龙',
    title: '星渊屠龙：全村的希望，冲啊！',
    introScene: 'battle_arena',
    introSpeaker: 'shen_yanqiu',
    introMood: 'happy',
    introNarrative:
      '太古星渊苍龙盘旋于星海之上，威压滔天。你掏出怀里的折叠屏玉简开了个美颜自拍：“家人们谁懂啊，穿越来修仙界居然要跟太古真龙对线了！老铁们点赞刷起来——道侣助战全员上阵，给我干它！”',
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“龙哥，商量个事，打赢了能借你两片龙鳞当纪念品不？”',
        reply: '苍龙震怒龙吟，沈砚秋与众红颜齐齐忍俊不禁：“别光顾着贫嘴，准备迎战！”',
        mood: 'happy',
        relationBonus: 8,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '正经修仙',
        label: '“诸位同袍，随我共破九霄星渊苍龙试炼！”',
        reply: '众红颜齐声应和，灵光冲天而起：“战！”',
        mood: 'neutral',
        relationBonus: 8,
        alignmentKey: 'righteous',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“打完这条大龙，我就带你们游遍九霄蜜月旅行！”',
        reply: '红颜脸颊泛红、剑意更盛：“那你可得赢漂亮点！”',
        mood: 'shy',
        relationBonus: 10,
        alignmentKey: 'romantic',
      },
    ],
    objectiveSummary: '在「演武场」率队击败终极 BOSS【九霄星渊 · 太古星渊苍龙】',
    targetScene: 'battle_arena',
    highlightAction: 'open_arena',
    targetEncounterId: 'celestial_star_dragon',
    checkCompleted: (s) => Boolean(s.worldFlags.passed_star_dragon_trial),
    turnInScene: 'taisu_terrace',
    turnInSpeaker: 'shen_yanqiu',
    turnInMood: 'happy',
    turnInNarrative:
      '随着最后一道星火奥义落下，太古星渊苍龙化作漫天金雨散入星盘，太素观星阁重归清明！你以现代穿越者之身笑傲九霄、抱得红颜归——主线圆满通关！接下来你依然可以继续在宗门自由游玩、收集全部红颜换装、挑战任意妖兽或用 AI 续写番外！',
    rewards: {
      cultivation: 300,
      spiritStones: 500,
      itemId: 'ningxing_dew',
      relationBonus: { shen_yanqiu: 15, jiang_zhiwei: 15, xie_fuguang: 15, pei_shuying: 15, yun_qingluo: 15 },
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

/** 结旬休整时随机触发的穿越爆笑红颜传音飞书 */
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
];

/** 搞笑日常互动台词库（离线秒出，不卡顿） */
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
