export type CutsceneId =
  | 'opening_transmigrate'
  | 'breakthrough_tribulation'
  | 'dao_oath_snow'
  | 'star_dragon_awakening';

export interface VideoCutsceneDef {
  id: CutsceneId;
  title: string;
  subtitle: string;
  caption: string;
  videoUrl: string;
  fallbackGradient: string;
}

/**
 * 精选 4 个高光电影级视频过场位（不多不少，把算力花在刀刃上）：
 * - 用户生成 mp4 放入 public/assets/games/wendao-hongchen/videos/ 后自动全屏播放
 * - 视频未放入前自动降级为高燃动态星轨字幕过场，绝不黑屏或报错
 */
export const VIDEO_CUTSCENES: Record<CutsceneId, VideoCutsceneDef> = {
  opening_transmigrate: {
    id: 'opening_transmigrate',
    title: '太素星台 · 初入仙门',
    subtitle: 'OPENING CINEMATIC',
    caption: '星河倒悬，残玉微鸣——身怀太素星屑的少年踏云登阶，正式入主九霄问道长途。',
    videoUrl: './assets/games/wendao-hongchen/videos/opening_transmigrate.mp4',
    fallbackGradient: 'from-indigo-950 via-slate-950 to-amber-950/60',
  },
  breakthrough_tribulation: {
    id: 'breakthrough_tribulation',
    title: '九霄天劫 · 破境飞跃',
    subtitle: 'TRIBULATION BREAKTHROUGH',
    caption: '紫雷贯空，星脉重塑！踏破凡尘桎梏，以赤子道心叩问长生大道！',
    videoUrl: './assets/games/wendao-hongchen/videos/breakthrough_tribulation.mp4',
    fallbackGradient: 'from-sky-950 via-indigo-950 to-slate-950',
  },
  dao_oath_snow: {
    id: 'dao_oath_snow',
    title: '剑雪山海 · 红尘结契',
    subtitle: 'DAO COMPANION OATH',
    caption: '万仞飞雪落满肩头，双星同辉为证——此生仙途风雪，唯愿与卿共赴。',
    videoUrl: './assets/games/wendao-hongchen/videos/dao_oath_snow.mp4',
    fallbackGradient: 'from-rose-950/75 via-slate-950 to-amber-950/60',
  },
  star_dragon_awakening: {
    id: 'star_dragon_awakening',
    title: '太古星渊 · 苍龙苏醒',
    subtitle: 'FINAL BOSS AWAKENING',
    caption: '云海撕裂，太古龙吟震彻九霄！唯有携红颜同心破局者，方能执掌太素星盘！',
    videoUrl: './assets/games/wendao-hongchen/videos/star_dragon_awakening.mp4',
    fallbackGradient: 'from-amber-950/80 via-indigo-950 to-black',
  },
};
