import { useEffect, useRef, useState } from 'react';
import { EXPR_GRID_POS, MOOD_LABELS } from '../data/characters';
import { CHARACTER_OUTFITS, type OutfitId } from '../data/outfits';
import { extractAssetKey, usePortraitStore } from '../store/usePortraitStore';
import type { CharacterStaticDef, MoodType } from '../types';
import { XianxiaFallbackArt } from './XianxiaFallbackArt';

interface Props {
  character: CharacterStaticDef;
  mood?: MoodType;
  outfitId?: OutfitId;
  preferExpression?: boolean;
  animateMotion?: boolean;
  variant?: 'card' | 'fullbody';
  className?: string;
  showMoodBadge?: boolean;
  showCaption?: boolean;
  compactFallback?: boolean;
}

/**
 * 真人动态立绘组件：
 * 1. 支持 `card`（紧凑头像卡片）与 `fullbody`（舞台全身完整立绘，object-contain object-bottom 不裁剪头脚）。
 * 2. 默认直接渲染由 6 格动作帧无缝溶帧拼接的单文件动态 WebP (`*_anim.webp`)，不可见或切后台时自动降级静帧以省电省显存。
 * 3. 切换剧情换装（星灯盛装 / 山海结契礼服）时展示对应超清换装剧照。
 * 4. 若无对应动图（如普通 NPC），直接展示超清原图。
 */
export function CharacterPortrait({
  character,
  mood = 'neutral',
  outfitId = 'default',
  preferExpression = false,
  animateMotion = false,
  variant = 'card',
  className = 'h-64 w-full',
  showMoodBadge = true,
  showCaption = true,
  compactFallback = false,
}: Props) {
  const customMap = usePortraitStore((s) => s.customMap);
  const containerRef = useRef<HTMLDivElement | null>(null);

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
  const [isVisible, setIsVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(
    () => typeof document === 'undefined' || document.visibilityState === 'visible',
  );

  useEffect(() => {
    setImgFailed(false);
    setExprFailed(false);
    setAnimFailed(false);
  }, [character.id, outfitId, customPortrait, customExpr, customAnim]);

  useEffect(() => {
    if (!animateMotion || typeof document === 'undefined') return;
    const onVisibility = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [animateMotion]);

  useEffect(() => {
    if (!animateMotion || typeof IntersectionObserver === 'undefined' || !containerRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [animateMotion]);

  const hasBuiltInAnim = Boolean(character.exprSheetUrl);
  const effectiveAnimSrc = customAnim || (hasBuiltInAnim ? `./assets/games/wendao-hongchen/${animKey}.webp` : undefined);
  const effectiveExprSrc = customExpr || character.exprSheetUrl;
  const effectivePortraitSrc = customPortrait || portraitUrl;

  const isCustomOutfit = outfitId !== 'default';
  const isFullbody = variant === 'fullbody';
  const allowMotionNow = animateMotion && isVisible && tabVisible;
  // fullbody 模式跳过 3x2 表情裁剪网格，优先展示完整全身立绘或动态立绘
  const useAnimatedWebp = Boolean(!isCustomOutfit && allowMotionNow && effectiveAnimSrc && !animFailed);
  const useExprSheet = Boolean(
    !isFullbody && !isCustomOutfit && !useAnimatedWebp && preferExpression && effectiveExprSrc && !exprFailed,
  );
  const useStaticPortrait = Boolean(!useAnimatedWebp && !useExprSheet && effectivePortraitSrc && !imgFailed);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${
        isFullbody
          ? 'rounded-none border-0 bg-transparent'
          : `rounded-xl border border-amber-400/25 bg-gradient-to-br ${character.accentGradient}`
      } ${className}`}
    >
      {useAnimatedWebp && effectiveAnimSrc ? (
        <img
          src={effectiveAnimSrc}
          alt={character.name}
          decoding="async"
          onError={() => setAnimFailed(true)}
          className={
            isFullbody
              ? 'h-full w-full object-contain object-bottom drop-shadow-[0_12px_32px_rgba(0,0,0,0.85)]'
              : 'h-full w-full object-cover object-top'
          }
        />
      ) : useExprSheet && effectiveExprSrc ? (
        <div
          className="h-full w-full bg-no-repeat"
          style={{
            backgroundImage: `url(${effectiveExprSrc})`,
            backgroundSize: '300% 200%',
            backgroundPosition: EXPR_GRID_POS[mood],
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
          className={
            isFullbody
              ? 'h-full w-full object-contain object-bottom drop-shadow-[0_12px_32px_rgba(0,0,0,0.85)]'
              : 'h-full w-full object-cover object-top'
          }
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
                {MOOD_LABELS[mood]}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
