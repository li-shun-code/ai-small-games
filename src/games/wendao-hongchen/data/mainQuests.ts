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
    | 'banquet_oath'
    | 'open_gamble'
    | 'open_scan'
    | 'open_secret_realm';
  label: string;
  desc: string;
  apCost: number;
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
    subtitle: '悬崖古殿与巨型黄金星盘，宗门中枢与神识巡查所在',
    bgUrl: './assets/games/wendao-hongchen/bg_taisu_terrace.webp',
    locationLabel: '太素星台',
    residents: ['shen_yanqiu', 'yun_qingluo', 'su_wanxing', 'taisu_zhenren'],
    defaultSpeaker: 'shen_yanqiu',
    quickTag: '主线中枢 · 神识辨妖',
    actions: [
      { id: 'meditate', label: '观星挂机打坐', desc: '消耗 1 精力，修为大涨 + 稳固心境', apCost: 1 },
      { id: 'open_scan', label: '神识辨妖找伪人', desc: '消耗 1 精力，扫描灵脉揪出潜伏画皮妖修', apCost: 1 },
      { id: 'date_chat', label: '找红颜唠嗑整活', desc: '消耗 1 精力，互动涨好感', apCost: 1 },
      { id: 'banquet_oath', label: '出席星台盛会', desc: '触发星灯夜宴大典', apCost: 0 },
    ],
  },
  {
    id: 'herb_garden',
    name: '百草悬圃',
    subtitle: '云雾仙药圃与白玉小径，姜知微与苏晚星的科研基地',
    bgUrl: './assets/games/wendao-hongchen/bg_herb_garden.webp',
    locationLabel: '百草悬圃',
    residents: ['jiang_zhiwei', 'su_wanxing', 'pei_shuying'],
    defaultSpeaker: 'jiang_zhiwei',
    quickTag: '采摘灵草 · 奇迹炼丹',
    actions: [
      { id: 'gather_herb', label: '采摘星露草', desc: '消耗 1 精力，采集灵草并赚取灵石', apCost: 1 },
      { id: 'refine_pill', label: '奇迹控火炼丹', desc: '消耗 1 精力，3轮控火拼手速：九纹仙丹或爆笑炸炉', apCost: 1 },
      { id: 'date_chat', label: '陪师妹摸鱼喝茶', desc: '消耗 1 精力，好感飙升', apCost: 1 },
    ],
  },
  {
    id: 'mirage_market',
    name: '云崖夜市',
    subtitle: '灯火璀璨的仙侠步行街，坊市淘宝、赌石盲盒与话术暗访地',
    bgUrl: './assets/games/wendao-hongchen/bg_mirage_market.webp',
    locationLabel: '云崖夜市',
    residents: ['xie_fuguang', 'murong_fei', 'jiu_niang'],
    defaultSpeaker: 'xie_fuguang',
    quickTag: '云崖赌石 · 话术说服',
    actions: [
      { id: 'open_shop', label: '逛坊市砍价淘宝', desc: '买丹药与女主最爱礼物（不耗精力）', apCost: 0 },
      { id: 'open_gamble', label: '云崖赌石开盲盒', desc: '一刀天堂一刀地狱，切出太古星髓暴富（不耗精力）', apCost: 0 },
      { id: 'investigate_market', label: '话术说服套情报', desc: '消耗 1 精力，心理博弈击穿黑市眼线防线', apCost: 1 },
      { id: 'date_chat', label: '和夜市佳人唠嗑', desc: '消耗 1 精力，互动涨好感', apCost: 1 },
    ],
  },
  {
    id: 'snow_sword_peak',
    name: '剑雪峰',
    subtitle: '万仞飞雪绝壁，高冷剑仙沈砚秋练剑与秘境入口所在',
    bgUrl: './assets/games/wendao-hongchen/bg_snow_sword_peak.webp',
    locationLabel: '剑雪峰',
    residents: ['shen_yanqiu', 'lu_hanzhou'],
    defaultSpeaker: 'shen_yanqiu',
    quickTag: '剑意试炼 · 雪夜誓约',
    actions: [
      { id: 'sword_practice', label: '雪崖练剑悟道', desc: '消耗 1 精力，修为与剑意大涨', apCost: 1 },
      { id: 'open_secret_realm', label: '星渊秘境搜打撤', desc: '消耗 1 精力，5层探宝见好就收或赌命翻倍', apCost: 1 },
      { id: 'date_chat', label: '逗高冷师姐破功', desc: '消耗 1 精力，沈砚秋好感大涨', apCost: 1 },
      { id: 'banquet_oath', label: '许下山海道侣誓约', desc: '与羁绊最深红颜结为道侣', apCost: 0 },
    ],
  },
  {
    id: 'battle_arena',
    name: '演武场',
    subtitle: '星海盘龙浮空擂台，15大讨妖悬赏与星渊秘境入口',
    bgUrl: './assets/games/wendao-hongchen/bg_battle_arena.webp',
    locationLabel: '演武场',
    residents: ['pei_shuying', 'murong_fei', 'yun_qingluo'],
    defaultSpeaker: 'pei_shuying',
    quickTag: '15大悬赏 · 秘境搜打撤',
    actions: [
      { id: 'open_arena', label: '开启讨妖悬赏', desc: '7位红颜自由编队 + 自动战斗与2倍速', apCost: 0 },
      { id: 'open_secret_realm', label: '星渊秘境搜打撤', desc: '消耗 1 精力，5层高危寻宝随时安全撤离', apCost: 1 },
      { id: 'sword_practice', label: '擂台热身切磋', desc: '消耗 1 精力，涨修为练手感', apCost: 1 },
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
    introScene: 'taisu_terrace',
    introBeats: [
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '旁白 · 魂穿瞬间',
        mood: 'neutral',
        hidePortrait: true,
        text: '凌晨三点，你刚改完第 18 版《季度复盘PPT》，两眼一黑趴在了工位上。再睁眼时，头顶不是公司日光灯，而是漫天银河与一座悬浮在云海悬崖上的巨型黄金星盘！',
      },
      {
        speakerId: 'shen_yanqiu',
        speakerLabel: '你的内心 OS',
        mood: 'surprised',
        hidePortrait: true,
        text: '你低头摸了摸口袋——手机没了，取而代之的是一块长得酷似“古代折叠屏”的发光玉简。还没来得及感慨“卧槽真穿越了”，一阵刺骨剑风已经抵在了你鼻尖三寸处。',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'angry',
        text: '“新来的外门弟子？胆子不小，竟敢在太素星台睡大觉。还拿着传音玉简发呆——星盘灵脉今夜突然躁动，立刻去【百草悬圃】采一株星露草回来稳住阵眼！”',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“师姐，刚入职第一天就派急单，这算加班给双倍灵石吗？”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'surprised',
            text: '沈砚秋明显愣了半拍，柳眉微蹙：“……什么‘加斑’？什么‘入职’？你莫不是摔坏了脑子？”',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'neutral',
            text: '她无奈地把剑按回鞘中，冷着脸补了一句：“罢了，采回来宗门会给你记功发灵石。百草悬圃就在东边云崖，快去，别真拖到星盘炸了。”',
          },
        ],
        relationBonus: 6,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“哇，仙侠世界画质这么顶！师姐放心，你的事我包办！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'shy',
            text: '沈砚秋耳尖微不可察地泛起一丝淡红，迅速别过脸去：“满嘴胡言乱语……什么‘画质’。”',
          },
          {
            speakerId: 'shen_yanqiu',
            mood: 'neutral',
            text: '“少贫嘴。去【百草悬圃】找姜知微师妹领一株星露草，速去速回。”',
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
            text: '沈砚秋柳眉倒竖，剑鞘轻轻一敲你的脑门：“好个胆大包天的惫懒弟子！既如此，你便留在山门扫地反省五十年罢！”',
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
        mood: 'happy',
        text: '你刚把发光的星露草薅进怀里，花丛里“咻”地探出一个扎着仙髻的甜美少女：“呀！好快的手速！你就是沈师姐派来的新师弟吧？我是姜知微！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'surprised',
        text: '“等一下等一下，生星露草直接拿回去药效会跑掉一半的！不如咱俩现场把它炼成【星露凝气丹】，沈师姐见了肯定对你刮目相看！”',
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
        text: '姜知微兴冲冲搬出一尊青铜小丹炉，拍拍炉身：“炼丹讲究火候精准，外门弟子十个有九个都会炸炉成黑炭——不过我看师弟气质非凡，一定行！”',
      },
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '你的内心 OS',
        mood: 'surprised',
        hidePortrait: true,
        text: '你凑近一看那丹炉的进气阀和灵火刻度，当场乐了：这不就是古风版带温控的手冲咖啡壶加空气炸锅吗？！',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“放心，我按 92 度水温闷蒸三十秒的手冲秘法来控火！”',
        replyBeats: [
          {
            speakerId: 'jiang_zhiwei',
            mood: 'surprised',
            text: '姜知微眼睛瞪得圆圆的：“九十二度？闷蒸？师弟你莫非是哪位隐世丹尊的传人？！”',
          },
          {
            speakerId: 'jiang_zhiwei',
            mood: 'happy',
            text: '“太厉害了！快点【手冲科学炼丹】让我开开眼界！”',
          },
        ],
        relationBonus: 7,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“有这么可爱的师姐手把手教，就算真炸炉我也认了！”',
        replyBeats: [
          {
            speakerId: 'jiang_zhiwei',
            mood: 'shy',
            text: '姜知微脸颊腾地一红，轻轻拍了下丹炉：“哎呀别乱说！真炸了炉子我就把你熏成小花猫！快开始炼丹吧！”',
          },
        ],
        relationBonus: 8,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '正经修仙',
        label: '“多谢姜师姐指点，我这就凝神静气开炉试丹！”',
        replyBeats: [
          {
            speakerId: 'jiang_zhiwei',
            mood: 'happy',
            text: '姜知微笑弯了眼：“嗯嗯，火候稳住，我在旁边替你盯着！”',
          },
        ],
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '在「百草悬圃」点击【手冲科学炼丹】',
    nextCtaLabel: '🔥 立即在百草悬圃【手冲科学炼丹】',
    targetScene: 'herb_garden',
    highlightAction: 'refine_pill',
    checkCompleted: (s) => Boolean(s.worldFlags.q2_pill_refined),
    turnInScene: 'taisu_terrace',
    turnInBeats: [
      {
        speakerId: 'shen_yanqiu',
        mood: 'surprised',
        text: '你带着香气扑鼻的极品凝气丹回到太素星台。沈砚秋接过瓷瓶轻嗅片刻，眸中罕见地闪过一丝惊艳：“丹纹圆润、毫无焦气……你真是个外门菜鸟？”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'worried',
        text: '“星盘暂时稳住了。不过刚接到暗哨急报，山脚【云崖夜市】混进了携带着妖气的神秘商贩。你下山去坊市采购些丹药礼物，顺便探探风声。”',
      },
    ],
    rewards: {
      cultivation: 35,
      spiritStones: 65,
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
    introBeats: [
      {
        speakerId: 'xie_fuguang',
        speakerLabel: '云崖夜市 · 灯火通明',
        mood: 'happy',
        hidePortrait: true,
        text: '刚踏入云崖夜市，满街鎏金花灯与叫卖声扑面而来。你习惯性凑到摊位前张口就是一句：“老板，这丹药能不能帮我砍一刀、全场包邮？”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'happy',
        text: '话音刚落，身后响起银铃般的轻笑。一位身着紫金华服、手持折扇的明艳美人倚在灯笼下：“噗——小道友，你这砍价话术我走遍九霄都没听过，太有意思了！我是谢扶光。”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'neutral',
        text: '“先去前面坊市随便淘一件你用得上的丹药或礼物，姐姐顺便带你认认这条街的门道。”',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“谢姑娘，咱俩合伙搞个修仙界直播带货，保准日进万块灵石！”',
        replyBeats: [
          {
            speakerId: 'xie_fuguang',
            mood: 'happy',
            text: '谢扶光笑得花枝乱颤，折扇轻点你肩头：“‘带货’这词听着就发财！行啊，先去坊市买件东西让我看看你的眼光！”',
          },
        ],
        relationBonus: 8,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“这满街花灯加起来，都不及谢姑娘眼底一分星光。”',
        replyBeats: [
          {
            speakerId: 'xie_fuguang',
            mood: 'shy',
            text: '谢扶光挑眉轻笑，眼波流转：“嘴这么甜，怕不是专门来哄姐姐给你免单的吧？快去逛坊市！”',
          },
        ],
        relationBonus: 7,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '正经修仙',
        label: '“幸会谢姑娘，我先去坊市购置些宗门急需的丹药。”',
        replyBeats: [
          {
            speakerId: 'xie_fuguang',
            mood: 'neutral',
            text: '谢扶光优雅点头：“去吧，挑完回来，我有件关于山门妖兽的急事告诉你。”',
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
        speakerId: 'xie_fuguang',
        mood: 'worried',
        text: '你刚把宝贝揣进纳戒，谢扶光脸色微变凑近低语：“不好了，刚收到线报，一群受星潮惊扰的【霜尾星狼】已经摸到宗门演武场外围了！”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'happy',
        text: '“沈砚秋已经提剑赶去【演武场】了。你也快去英雄救美——记住，演武场可以拉上红颜组队，还能开【自动斗法】和【2x 加速】，打起来超爽！”',
      },
    ],
    rewards: {
      cultivation: 40,
      spiritStones: 60,
      relationBonus: { xie_fuguang: 8 },
      flag: 'q3_done',
    },
  },
  {
    index: 3,
    act: 1,
    actTitle: '第一幕 · 社畜魂穿修仙界',
    title: '演武初试：带高冷师姐刷新手本',
    introScene: 'battle_arena',
    introBeats: [
      {
        speakerId: 'shen_yanqiu',
        mood: 'neutral',
        text: '星海盘龙擂台上狂风呼啸，两头眼冒青光的妖狼正低吼逼近。沈砚秋长剑出鞘，月白衣袂翻飞：“你来得正好！别光顾着嘴皮子厉害，今天实战让我看看你的本事。”',
      },
      {
        speakerId: 'shen_yanqiu',
        mood: 'happy',
        text: '“点击【开启讨妖悬赏】，选上我和知微助战，一起拿下「云崖星煞妖狼」！”',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“师姐你在前面打输出，我在后面喊 666 顺便补刀！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'happy',
            text: '沈砚秋唇角忍不住微微扬起：“……站我身后也无妨，别真被狼咬着衣角就行。上吧！”',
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
            text: '沈砚秋目光清冽：“好气魄！开启悬赏，出招吧！”',
          },
        ],
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“为了在师姐面前帅一把，今天这狼王我必秒杀！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'shy',
            text: '沈砚秋轻哼一声，握剑的手却稳稳护在你身侧：“少贫嘴，莫受伤。”',
          },
        ],
        relationBonus: 7,
        alignmentKey: 'romantic',
      },
    ],
    objectiveSummary: '在「演武场」编队击败【云崖星煞妖狼】',
    nextCtaLabel: '⚔️ 开启演武悬赏 · 击败云崖星煞妖狼',
    targetScene: 'battle_arena',
    highlightAction: 'open_arena',
    targetEncounterId: 'cliff_wolf',
    checkCompleted: (s) => Boolean(s.worldFlags.defeated_cliff_wolf),
    turnInScene: 'taisu_terrace',
    turnInBeats: [
      {
        speakerId: 'yun_qingluo',
        mood: 'happy',
        text: '刚从演武场凯旋，观星司圣女云清洛手捧发光星仪迎了上来，声音柔如清泉：“厉害呀！你打跑妖狼那一刻，星盘上的命星一下子亮了好多！”',
      },
      {
        speakerId: 'yun_qingluo',
        mood: 'surprised',
        text: '“不过炼气初期还是太容易被欺负了——你现在修为已经攒得差不多，快再打坐一次或吃颗丹药，点击顶部发光的【突破】晋升「炼气中期」吧！”',
      },
    ],
    rewards: {
      cultivation: 60,
      spiritStones: 85,
      itemId: 'ningqi_pill',
      relationBonus: { shen_yanqiu: 8, yun_qingluo: 8 },
      flag: 'q4_done',
    },
  },

  // ==================== 第二幕：破境撩妹两不误 ====================
  {
    index: 4,
    act: 2,
    actTitle: '第二幕 · 破境撩妹两不误',
    title: '凝气破境：修仙界的第一次升职加薪',
    introScene: 'taisu_terrace',
    introBeats: [
      {
        speakerId: 'yun_qingluo',
        mood: 'happy',
        text: '云清洛眨着星眸指了指你头顶：“在太素星台【观星挂机打坐】，或者打开右上角【红颜·纳戒】吃一颗星露凝气丹，修为条满 100% 就能一键突破到「炼气中期」哦！”',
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
            text: '云清洛掩唇轻笑：“你的用词总是这么奇妙，连我手里的星仪都跟着闪个不停呢。快去突破吧！”',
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
            text: '云清洛微微垂眸，星仪光辉映红了她的脸颊：“那……我就在星台替你护法。”',
          },
        ],
        relationBonus: 8,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '正经修仙',
        label: '“多谢清洛仙子提点，我这就静心打坐冲击炼气中期！”',
        replyBeats: [
          {
            speakerId: 'yun_qingluo',
            mood: 'neutral',
            text: '云清洛温柔点头：“嗯，静心凝神，必能一举破关。”',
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
        speakerId: 'shen_yanqiu',
        mood: 'happy',
        text: '一道星辉光柱冲天而起，你成功晋升炼气中期！剑雪峰上，沈砚秋远远望着你破境的异象，眼底闪过一丝笑意：“修炼速度竟如此惊人。”',
      },
      {
        speakerId: 'pei_shuying',
        mood: 'happy',
        text: '英姿飒爽的师姐裴疏影大步走来拍了拍你肩膀：“别光顾着当卷王啊！修仙界讲究道侣同心，去挑一位你最心仪的红颜约会送礼，把好感刷到 30，解锁她的专属换装吧！”',
      },
    ],
    rewards: {
      cultivation: 45,
      spiritStones: 95,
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
    introBeats: [
      {
        speakerId: 'pei_shuying',
        mood: 'happy',
        text: '裴疏影抱剑挑眉：“怎么样，沈砚秋高冷、姜知微软萌、谢扶光精明、云清洛温柔、我最爽快——点下方的【逗高冷师姐破功】或点右上角送件礼物，随便让哪位女主好感达到 **30** 就过关！”',
      },
    ],
    introChoices: [
      {
        styleTag: '嘴甜撩人',
        label: '“疏影师姐这么飒，要不我就先从攻略你开始？”',
        replyBeats: [
          {
            speakerId: 'pei_shuying',
            mood: 'happy',
            text: '裴疏影哈哈大笑：“有眼光！只要你剑法别输给我，姐随时欢迎！”',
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
            text: '裴疏影翻了个好看的白眼：“野心不小，小心哪天修罗场翻车我可不救你！”',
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
            text: '裴疏影点点头：“去吧，送礼和互动涨好感最快。”',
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
        mood: 'worried',
        text: '刚和红颜感情升温，百草悬圃突然冲天燃起诡异青色妖火！姜知微急得直跺脚：“大事不好啦师弟！一只百年【赤炎九尾狐】趁夜闯进药园，抢走了星髓玉盒往演武场逃了！”',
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
    introScene: 'battle_arena',
    introBeats: [
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '迷雾竹林 · 拦路截妖',
        mood: 'worried',
        hidePortrait: true,
        text: '竹林尽头，通体赤焰的九尾妖狐晃着九条毛茸茸的大尾巴冷笑：“区区人类小修，也敢挡本座去路？”',
      },
      {
        speakerId: 'jiang_zhiwei',
        speakerLabel: '你的神吐槽',
        mood: 'surprised',
        hidePortrait: true,
        text: '你盯着它蓬松的大尾巴脱口而出：“不是，哥们你这九条尾巴洗一次头得用半瓶海飞丝吧？分叉这么严重还不做护理！” 九尾狐当场血压拉满炸毛了！',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“别气别气，打赢了我就送你一瓶百草悬圃特制护发灵露！”',
        replyBeats: [
          {
            speakerId: 'jiang_zhiwei',
            mood: 'happy',
            text: '姜知微憋笑憋得肩膀发抖：“师弟你怎么连大妖都敢吐槽啊！快点开演武场，我给你加血！”',
          },
        ],
        relationBonus: 7,
        alignmentKey: 'cunning',
      },
      {
        styleTag: '嘴甜撩人',
        label: '“知微站我后面，这大狐狸皮毛不错，打完给你做条围脖！”',
        replyBeats: [
          {
            speakerId: 'jiang_zhiwei',
            mood: 'shy',
            text: '姜知微又羞又笑：“哪有拿百年大妖做围脖的呀，你自己千万小心！”',
          },
        ],
        relationBonus: 8,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '正经修仙',
        branchTag: 'Tony老师BE',
        endingId: 'be_fox_hairdresser',
        label: '“不打了！狐兄不如坐下，我给你九条尾巴做个全套烫染护理！”',
        replyBeats: [
          {
            speakerId: 'jiang_zhiwei',
            mood: 'surprised',
            text: '九尾狐居然真被你忽悠得心动了，当场把你扛回青丘洞府签了百年“御用美发师卖身契”！姜知微在后面目瞪口呆！',
          },
        ],
        relationBonus: 2,
        alignmentKey: 'cunning',
      },
    ],
    objectiveSummary: '在「演武场」编队击败【迷雾竹林 · 九尾赤狐妖】',
    nextCtaLabel: '⚔️ 开启演武悬赏 · 讨伐九尾赤狐妖',
    targetScene: 'battle_arena',
    highlightAction: 'open_arena',
    targetEncounterId: 'bamboo_fox_demon',
    checkCompleted: (s) => Boolean(s.worldFlags.subdued_nine_tail_fox),
    turnInScene: 'mirage_market',
    turnInBeats: [
      {
        speakerId: 'xie_fuguang',
        mood: 'surprised',
        text: '九尾狐抱头鼠窜，你在夺回的星髓盒底摸出半张盖着黑市火漆印的密信！谢扶光眼神骤冷：“这印记来自云崖夜市暗巷——宗门里有人跟妖兽里应外合！”',
      },
      {
        speakerId: 'xie_fuguang',
        mood: 'neutral',
        text: '“走，跟我去【云崖夜市】暗访查个水落石出，别让那内鬼跑了。”',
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
        mood: 'neutral',
        text: '云崖夜市暗巷人影幢幢。谢扶光轻摇折扇：“直接硬闯会打草惊蛇，你有什么高招？”',
      },
      {
        speakerId: 'xie_fuguang',
        speakerLabel: '你的剧本杀之魂',
        mood: 'happy',
        hidePortrait: true,
        text: '你大手一挥：“这我在行啊！我在老家玩过一百局剧本杀——你在茶楼喝茶接应，我假装百亿灵石甲方大老板进去【暗访黑市情报】套他话！”',
      },
    ],
    introChoices: [
      {
        styleTag: '现代整活',
        label: '“看我用‘百亿风投大饼’把黑市眼线忽悠得底裤都不剩！”',
        replyBeats: [
          {
            speakerId: 'xie_fuguang',
            mood: 'happy',
            text: '谢扶光笑得直捂嘴：“就凭你这张能把死人说活的嘴，他们不吐实话都难。快去！”',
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
            text: '谢扶光眼波含笑：“行啊，你要真揪出内鬼，姐姐亲自下厨都行。”',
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
            text: '谢扶光点头：“有异动立刻发传音玉简，我随时接应。”',
          },
        ],
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '在「云崖夜市」点击【暗访黑市情报】查明真相',
    nextCtaLabel: '🕵️ 立即在云崖夜市【暗访黑市情报】',
    targetScene: 'mirage_market',
    highlightAction: 'investigate_market',
    checkCompleted: (s) => Boolean(s.worldFlags.q8_intel_found),
    turnInScene: 'taisu_terrace',
    turnInBeats: [
      {
        speakerId: 'yun_qingluo',
        mood: 'surprised',
        text: '情报实锤了：内鬼竟打算趁今晚观星大典引爆星潮！回到【太素星台】，万盏星灯已经亮起，沈砚秋和云清洛换上了流光溢彩的盛装礼服，正等你一起将计就计！',
      },
    ],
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
    title: '星灯夜宴：盛装赴宴稳住全场',
    introScene: 'taisu_terrace',
    introBeats: [
      {
        speakerId: 'shen_yanqiu',
        mood: 'shy',
        text: '万盏星灯悬于云海之上，沈砚秋难得换下素白剑袍，一袭鎏金雪纱盛装美得令人移不开眼。她轻咳一声别过头：“大典已开，点击【出席星台盛会】稳住星潮吧。”',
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
            text: '沈砚秋脸颊飞红，忍不住轻笑出声：“……就你整天满嘴奇怪话。不过，谢谢。”',
          },
        ],
        relationBonus: 10,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '现代整活',
        label: '“这排面堪比仙界跨年晚会，今晚我必拿下全场 MVP！”',
        replyBeats: [
          {
            speakerId: 'shen_yanqiu',
            mood: 'happy',
            text: '沈砚秋无奈摇头却带着笑：“虽不懂什么是‘艾姆维皮’，但今晚确实要靠你。”',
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
            text: '沈砚秋神色肃然点头：“好，星灯已起，请入席。”',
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
        speakerId: 'pei_shuying',
        mood: 'angry',
        text: '星灯夜宴刚刚落幕，轰隆巨响震彻云崖！寒潭封印被残余内鬼撕裂，一头紫雷缠身的【玄冥黑蛟】腾空而出直扑山门！裴疏影拔剑大喝：“来得正好！走，去演武场把这条大泥鳅炖了！”',
      },
    ],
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
    introBeats: [
      {
        speakerId: 'pei_shuying',
        mood: 'happy',
        text: '玄冥黑蛟在云海中狂吼，紫雷滚滚。你仰头大喊：“喂，大黑泥鳅！你这闪电支不支持 120W 快充啊，我怀里的折叠屏玉简快没电了！” 黑蛟气得蛟须倒竖扑了过来！',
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
            text: '裴疏影朗声大笑：“哈哈哈！全蛟火锅听着不错，今晚我来掌勺！上！”',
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
            text: '裴疏影嘴角上扬：“少贫嘴，看剑！”',
          },
        ],
        relationBonus: 7,
        alignmentKey: 'romantic',
      },
      {
        styleTag: '正经修仙',
        label: '“阵型散开，留好星火放大招破它护甲！”',
        replyBeats: [
          {
            speakerId: 'pei_shuying',
            mood: 'neutral',
            text: '裴疏影赞许道：“临危不乱，大将之风！”',
          },
        ],
        relationBonus: 5,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '在「演武场」编队击败【寒潭秘境 · 玄冥黑蛟】',
    nextCtaLabel: '⚔️ 开启演武悬赏 · 斩杀玄冥黑蛟',
    targetScene: 'battle_arena',
    highlightAction: 'open_arena',
    targetEncounterId: 'abyss_flood_dragon',
    checkCompleted: (s) => Boolean(s.worldFlags.slain_abyss_flood_dragon),
    turnInScene: 'snow_sword_peak',
    turnInBeats: [
      {
        speakerId: 'shen_yanqiu',
        mood: 'shy',
        text: '黑蛟伏诛，九霄星渊深处却传来更威严的太古龙吟——真正的【太古星渊苍龙】苏醒了。决战前夜，沈砚秋在雪峰下轻声唤你：“大战前……去【剑雪峰】与心仪之人许下山海誓约吧。”',
      },
    ],
    rewards: {
      cultivation: 160,
      spiritStones: 220,
      itemId: 'snow_tassel',
      relationBonus: { pei_shuying: 10, shen_yanqiu: 8 },
      flag: 'q10_done',
    },
  },

  // ==================== 第四幕：山海同契与终局屠龙 ====================
  {
    index: 10,
    act: 4,
    actTitle: '第四幕 · 山海同契与终局屠龙',
    title: '山海同契：决战前夜的终极告白',
    introScene: 'snow_sword_peak',
    introBeats: [
      {
        speakerId: 'shen_yanqiu',
        mood: 'shy',
        text: '雪花无声飘落剑雪峰，月光温柔洒在古剑台上。一路从社畜穿越菜鸟走到今天，此刻点击【许下山海道侣誓约】，与羁绊最深的红颜正式结为道侣，解锁终极结契礼服与合击 Buff！',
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
            text: '她眸光微颤，轻轻握住你的手：“……那明日之战，无论天龙多强，我都与你寸步不离。”',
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
            text: '她破涕为笑，轻轻敲了下你的额头：“好，签一辈子，绝不反悔。”',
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
            text: '她郑重颔首，眼中星光璀璨：“生死相托，不负此约。”',
          },
        ],
        relationBonus: 12,
        alignmentKey: 'righteous',
      },
    ],
    objectiveSummary: '在「剑雪峰」点击【许下山海道侣誓约】完成结契',
    nextCtaLabel: '💍 立即【许下山海道侣誓约】',
    targetScene: 'snow_sword_peak',
    highlightAction: 'banquet_oath',
    checkCompleted: (s) => Boolean(s.worldFlags.q11_oath_done),
    turnInScene: 'battle_arena',
    turnInBeats: [
      {
        speakerId: 'yun_qingluo',
        mood: 'surprised',
        text: '山海契成，九霄云海瞬间裂开万丈金光！盘踞星海的【太古星渊苍龙】降临演武场，龙威震彻天地：“凡尘异界来客，若能接住本座九霄龙息，这太素星盘便归你执掌！”',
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
    introScene: 'battle_arena',
    introBeats: [
      {
        speakerId: 'shen_yanqiu',
        mood: 'happy',
        text: '太古星渊苍龙盘旋于星海之上，威压滔天。你掏出怀里的折叠屏玉简开了个美颜自拍：“家人们谁懂啊，穿越来修仙界居然要跟太古真龙对线了！老铁们点赞刷起来——道侣助战全员上阵，给我干它！”',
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
            text: '苍龙震怒龙吟，众红颜齐齐忍俊不禁：“别光顾着贫嘴，准备迎战！”',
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
            text: '红颜脸颊泛红、剑意更盛：“那你可得赢漂亮点！”',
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
            text: '太古苍龙居然真的舒服地眯起龙眼，一爪把你捞到龙背上带回九霄龙宫当了万年御用铲屎官……',
          },
        ],
        relationBonus: 0,
        alignmentKey: 'cunning',
      },
    ],
    objectiveSummary: '在「演武场」击败终极 BOSS【九霄星渊 · 太古星渊苍龙】',
    nextCtaLabel: '🐉 开启终极决战 · 挑战太古星渊苍龙',
    targetScene: 'battle_arena',
    highlightAction: 'open_arena',
    targetEncounterId: 'celestial_star_dragon',
    checkCompleted: (s) => Boolean(s.worldFlags.passed_star_dragon_trial),
    turnInScene: 'taisu_terrace',
    turnInBeats: [
      {
        speakerId: 'shen_yanqiu',
        mood: 'happy',
        text: '随着最后一道星火奥义落下，太古星渊苍龙化作漫天金雨散入星盘，太素观星阁重归清明！你以现代穿越者之身笑傲九霄、抱得红颜归——主线圆满通关！',
      },
      {
        speakerId: 'jiang_zhiwei',
        mood: 'happy',
        text: '接下来你依然可以在宗门大地图自由游玩、收集全部红颜换装、挑战任意妖兽，或随时接入 AI 大模型续写你的无限穿越番外！',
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
