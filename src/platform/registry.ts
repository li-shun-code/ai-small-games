import type { GameManifest } from '@/core/types';

export const GAME_REGISTRY: GameManifest[] = [
  {
    id: 'neon-racing',
    title: '极速霓虹：暗夜狂飙',
    subtitle: 'Three.js 3D 竞速 · 起伏赛道与氮气漂移',
    description:
      '驾驭星曜超跑征服三圈起伏霓虹高架赛道！与 5 名 AI 车手同场竞速，高速贴近对手触发「极限擦车」狂充氮气，踩上霓虹加速带飙破 380 km/h，从末位逆袭冲线夺冠。',
    tags: ['Three.js 3D', '极速赛车', '氮气喷射', '极限擦车', '合成引擎音效'],
    requiresAI: false,
    supportsOfflineDemo: true,
    estimatedTime: '约 5 分钟 / 3 圈竞速',
    coverImage: '',
    routePath: '/games/neon-racing',
    status: 'playable',
  },
  {
    id: 'cyber-fps',
    title: '星际突击：零号防线',
    subtitle: 'Three.js 3D 第一人称枪战 · 三武器战术射击',
    description:
      '步入 3D 霓虹战术竞技场抵御 5 波机械军团！鼠标锁定第一人称视角，自由切换脉冲突击步枪、重型裂空霰弹与磁轨穿甲狙击（右键高倍开镜），瞄准头盔触发 2 倍爆头暴击。',
    tags: ['Three.js 3D', 'FPS 枪战', '三类主武器', '爆头暴击', '2D 雷达'],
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
