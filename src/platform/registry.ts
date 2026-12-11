import type { GameManifest } from '@/core/types';

export const GAME_REGISTRY: GameManifest[] = [
  {
    id: 'qianyuan-dieying',
    title: '潜渊谍影',
    subtitle: '太素观星阁 · 仙侠双面卧底与当面审讯博弈',
    description:
      '你表面是太素观星阁新晋执事，暗地里却是血魔教安插的暗桩「子规」。三桩惊天宗门奇案接连爆发：夜半密谋留下真实破绽，白昼有限行动力奔走六处、周旋二十一位红颜与长老，毁证、嫁祸、买不在场证明或反水倒戈，终赴刑律堂五轮当面审讯，一语定生死。',
    tags: ['仙侠谍战', '双面卧底', '21人全员入局', '当面审讯', '六重结局'],
    requiresAI: true,
    supportsOfflineDemo: true,
    estimatedTime: '约 30 分钟 / 多周目',
    coverImage: './assets/games/wendao-hongchen/bg_snow_sword_peak.webp',
    routePath: '/games/qianyuan-dieying',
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
  {
    id: 'coming-detective',
    title: '浮世诡案录',
    subtitle: '筹备中 · 古风悬疑推理',
    description:
      '夜雨孤驿，连环奇案。步入案发现场搜证盘问，识破证词破绽，层层揭开尘封十年的案中案。',
    tags: ['悬疑推理', '即将登阁'],
    requiresAI: true,
    supportsOfflineDemo: false,
    estimatedTime: '约 45 分钟',
    coverImage: '',
    routePath: '/games/detective',
    status: 'coming_soon',
  },
];
