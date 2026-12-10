import { useEffect, useState } from 'react';
import { EXPR_GRID_POS, MOOD_LABELS } from '../data/characters';
import { CHARACTER_OUTFITS, type OutfitId } from '../data/outfits';
import { extractAssetKey, usePortraitStore } from '../store/usePortraitStore';
import type { CharacterStaticDef, MoodType } from '../types';
import { XianxiaFallbackArt } from './XianxiaFallbackArt';

const ALL_MOOD_FRAMES: MoodType[] = ['neutral', 'happy', 'shy', 'worried', 'angry', 'surprised'];

interface Props {
  character: CharacterStaticDef;
  mood?: MoodType;
  outfitId?: OutfitId;
  preferExpression?: boolean;
  animateMotion?: boolean;
  className?: string;
  showMoodBadge?: boolean;
  showCaption?: boolean;
  compactFallback?: boolean;
}

/**
 * 商业级真人动态立绘组件：
 * 1. 优先支持剧情换装（常服 / 星夜华服 / 道侣仙婚礼服）
 * 2. 支持 3x2 动态表情动作序列图（开启 animateMotion 时自动轮播微动作帧，实现“活起来”的动图演出）
 * 3. 也原生兼容由 scripts/stitch-sprites.py 拼接生成的真实 *_anim.webp 动图文件
 */
export function CharacterPortrait({
  character,
  mood = 'neutral',
  outfitId = 'default',
  preferExpression = false,
  animateMotion = false,
  className = 'h-64 w-full',
  showMoodBadge = true,
  showCaption = true,
  compactFallback = false,
}: Props) {
  const customMap = usePortraitStore((s) => s.customMap);

  const outfitDef =
    outfitId !== 'default'
      ? CHARACTER_OUTFITS[character.id]?.find((o) => o.id === outfitId)
      : undefined;

  const portraitUrl = outfitDef ? outfitDef.url : character.portraitUrl;
  const portraitKey = outfitDef ? outfitDef.assetKey : extractAssetKey(character.portraitUrl);
  const exprKey = extractAssetKey(character.exprSheetUrl);
  const animKey = `${character.id}_anim`;

  const customPortrait = portraitKey ? customMap[portraitKey] : undefined;
  const customExpr = exprKey ? customMap[exprKey] : undefined;
  const customAnim = customMap[animKey];

  const [imgFailed, setImgFailed] = useState(false);
  const [exprFailed, setExprFailed] = useState(false);
  const [animFailed, setAnimFailed] = useState(false);
  const [frameTick, setFrameTick] = useState(0);

  useEffect(() => {
    setImgFailed(false);
    setExprFailed(false);
    setAnimFailed(false);
  }, [character.id, outfitId, customPortrait, customExpr, customAnim]);

  // 开启动态微演时，在当前情绪帧与相邻自然动作帧之间柔和循环切换
  useEffect(() => {
    if (!animateMotion || outfitId !== 'default') {
      setFrameTick(0);
      return;
    }
    const timer = window.setInterval(() => {
      setFrameTick((t) => (t + 1) % 3);
    }, 1850);
    return () => window.clearInterval(timer);
  }, [animateMotion, outfitId, mood]);

  // 计算当前播放的精灵帧（在当前情绪与相邻动作之间柔和呼吸演绎）
  const baseIdx = Math.max(0, ALL_MOOD_FRAMES.indexOf(mood));
  const cycleFrames: MoodType[] = [
    mood,
    ALL_MOOD_FRAMES[(baseIdx + 1) % ALL_MOOD_FRAMES.length],
    mood === 'neutral' ? 'happy' : 'neutral',
  ];
  const activeFrameMood = animateMotion ? cycleFrames[frameTick % cycleFrames.length] : mood;

  const effectiveAnimSrc = customAnim || `./assets/games/wendao-hongchen/${animKey}.webp`;
  const effectiveExprSrc = customExpr || character.exprSheetUrl;
  const effectivePortraitSrc = customPortrait || portraitUrl;

  // 若切换了非默认剧情服装（华服/道侣礼服），优先展示换装高清剧照
  const isCustomOutfit = outfitId !== 'default';
  const useAnimatedWebp = Boolean(!isCustomOutfit && animateMotion && !animFailed && customAnim);
  const useExprSheet = Boolean(
    !isCustomOutfit && !useAnimatedWebp && preferExpression && effectiveExprSrc && !exprFailed,
  );
  const useStaticPortrait = Boolean(!useAnimatedWebp && !useExprSheet && effectivePortraitSrc && !imgFailed);

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-amber-400/25 bg-gradient-to-br ${character.accentGradient} ${className}`}
    >
      {useAnimatedWebp ? (
        <img
          src={effectiveAnimSrc}
          alt={character.name}
          onError={() => setAnimFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : useExprSheet && effectiveExprSrc ? (
        <div
          className={`h-full w-full bg-no-repeat transition-[background-position,transform] duration-500 ${
            animateMotion ? 'scale-[1.02]' : ''
          }`}
          style={{
            backgroundImage: `url(${effectiveExprSrc})`,
            backgroundSize: '300% 200%',
            backgroundPosition: EXPR_GRID_POS[activeFrameMood],
          }}
        >
          <img
            src={effectiveExprSrc}
            alt=""
            className="hidden"
            onError={() => setExprFailed(true)}
          />
        </div>
      ) : useStaticPortrait ? (
        <img
          src={effectivePortraitSrc}
          alt={character.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover object-top transition-transform duration-1000 ${
            animateMotion ? 'scale-[1.03]' : ''
          }`}
        />
      ) : (
        <XianxiaFallbackArt
          assetKey={portraitKey || character.id}
          name={character.name}
          subtitle={outfitDef ? `${character.name} · ${outfitDef.label}` : character.title}
          themeColor={character.themeColor}
          compact={compactFallback}
        />
      )}

      {showCaption && (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
          <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-serif-cn text-base font-bold text-white drop-shadow">
                {character.name}
              </p>
              <p className="truncate text-[11px] text-amber-200/85">
                {outfitDef ? `${outfitDef.label} · ${character.title}` : character.title}
              </p>
            </div>
            {showMoodBadge && (
              <span className="shrink-0 rounded-full border border-amber-300/35 bg-black/60 px-2.5 py-0.5 text-[10px] text-amber-200 backdrop-blur-sm">
                {animateMotion && !isCustomOutfit ? '✦ 动态 · ' : ''}
                {MOOD_LABELS[mood]}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
