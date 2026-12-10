import type { GameManifest } from '@/core/types';

export const GAME_REGISTRY: GameManifest[] = [
  {
    id: 'wendao-hongchen',
    title: '问道红尘',
    subtitle: '九霄浮洲 · 观星纪 AI 修仙剧情与回合制战棋',
    description:
      '入太素观星阁，探星盘残片百年秘辛。三位可攻略红颜与四位宗门江湖人物各怀执念，自由作答改写剧情走向，传音玉简谈情交友结仇、互赠奇物，更有阴阳师式行动条 + 星火回合制斗法。',
    tags: ['AI 剧情', '修仙恋爱', '阴阳师式战斗', '自由作答', '多结局'],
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
    subtitle: '筹备中 · AI 互动悬疑推理',
    description:
      '基于同一套本地模型配置与声明式事件引擎，自由盘问嫌疑人、搜证推理并揭开案中案。',
    tags: ['AI 推理', '即将上线'],
    requiresAI: true,
    supportsOfflineDemo: false,
    estimatedTime: '约 45 分钟',
    coverImage: '',
    routePath: '/games/detective',
    status: 'coming_soon',
  },
];
