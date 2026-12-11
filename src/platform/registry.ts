import type { GameManifest } from '@/core/types';

export const GAME_REGISTRY: GameManifest[] = [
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
