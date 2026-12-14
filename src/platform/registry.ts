import type { GameManifest } from '@/core/types';

export const GAME_REGISTRY: GameManifest[] = [
  {
    id: 'xiangqin-simulator',
    title: '相亲模拟器',
    subtitle: '实景都市恋爱 × 4大男主 × 《完蛋》分支回溯 × AI双模微信',
    description:
      '4位不同家境、学历、存款与专属机制的男主角任选！攻略6位风格迥异、戒心极高的真人画风女嘉宾：平日上班攒钱交房租、手机微信语音拉扯（支持无AI固定选项与AI自由对话改写分支）、8大城市地图约会、同居磨合与见家长领证，并附可随时回溯的《完蛋》式剧情分支图。',
    tags: ['实景恋爱', '4位男主', '6位女嘉宾', '分支回溯', 'AI双模', 'Edge-TTS配音'],
    requiresAI: false,
    supportsOfflineDemo: true,
    estimatedTime: '约 30 分钟 / 多结局',
    coverImage: './assets/games/xiangqin-simulator/cover.webp',
    routePath: '/games/xiangqin-simulator',
    status: 'playable',
  },
  {
    id: 'neon-racing',
    title: '极速霓虹：暗夜狂飙',
    subtitle: 'Three.js 3D 曲面建模竞速 · 5 款座驾任选',
    description:
      '支持星曜超跑、赤焰 F1、雷霆 V8 肌肉车、霓虹光轮机车与泰坦装甲越野 5 款 3D 曲面建模座驾！在起伏霓虹高架赛道与 5 名 AI 对手狂飙，极限擦车充氮气飙破 400 km/h。',
    tags: ['Three.js 3D', '5款车型', '氮气漂移', '极限擦车', '合成引擎音效'],
    requiresAI: false,
    supportsOfflineDemo: true,
    estimatedTime: '约 5 分钟 / 3 圈竞速',
    coverImage: '',
    routePath: '/games/neon-racing',
    status: 'playable',
  },
  {
    id: 'cyber-fps',
    title: '星穹特工：绯色防线',
    subtitle: 'Three.js 卡通渲染 3D 二次元枪战 · 4 女特工 × 6 武器',
    description:
      '从绯羽绫音、霜华零、炽星莉莉丝、幻月汐音四位二次元女特工中择一上阵！自由切换步枪、冲锋枪、霰弹、磁轨狙击、暴风加特林与赤炎榴弹 6 类武器，释放专属 E 技能击退 5 波机娘军团。',
    tags: ['3D 二次元枪战', '4位女特工', '6类主武器', '专属大招', '2D 雷达'],
    requiresAI: false,
    supportsOfflineDemo: true,
    estimatedTime: '约 8 分钟 / 5 波攻防',
    coverImage: '',
    routePath: '/games/cyber-fps',
    status: 'playable',
  },
  {
    id: 'wendao-hongchen',
    title: '问道红尘',
    subtitle: '九霄浮洲 · 古典仙侠剧情与策略斗法',
    description:
      '入太素观星阁，踏五幕十二回问仙长卷。十五位宗门红颜与同门各怀风骨与执念，从依丹方开炉炼丹、推演古阵秘辛，到九霄大比与星渊回合斗法，一念抉择改写飞升命数。',
    tags: ['古典仙侠', '十五红颜羁绊', '丹方炼丹', '回合斗法', '多结局'],
    requiresAI: true,
    supportsOfflineDemo: true,
    estimatedTime: '约 2 小时 / 多周目',
    coverImage: './assets/games/wendao-hongchen/cover.webp',
    routePath: '/games/wendao-hongchen',
    status: 'playable',
  },
];
