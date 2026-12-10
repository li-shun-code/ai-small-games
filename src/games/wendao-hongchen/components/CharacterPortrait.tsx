import { useEffect, useState } from 'react';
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
  className?: string;
  showMoodBadge?: boolean;
  showCaption?: boolean;
  compactFallback?: boolean;
}

/**
 * 真人动态立绘组件：
 * 1. 默认直接渲染由 6 格动作帧无缝溶帧拼接的单文件动态 WebP (`*_anim.webp`)，人物自然原地呼吸/微动，绝非轮播滑图！
 * 2. 切换剧情换装（星灯盛装 / 山海结契礼服）时展示对应超清换装剧照并叠加轻盈呼吸感微动。
 * 3. 若无对应动图（如普通 NPC），直接展示超清原图。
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

  useEffect(() => {
    setImgFailed(false);
    setExprFailed(false);
    setAnimFailed(false);
  }, [character.id, outfitId, customPortrait, customExpr, customAnim]);

  const hasBuiltInAnim = Boolean(character.exprSheetUrl);
  const effectiveAnimSrc = customAnim || (hasBuiltInAnim ? `./assets/games/wendao-hongchen/${animKey}.webp` : undefined);
  const effectiveExprSrc = customExpr || character.exprSheetUrl;
  const effectivePortraitSrc = customPortrait || portraitUrl;

  const isCustomOutfit = outfitId !== 'default';
  // 只要开启了动态模式且非换装状态，直接播放单文件无缝拼接动图 (*_anim.webp)
  const useAnimatedWebp = Boolean(!isCustomOutfit && animateMotion && effectiveAnimSrc && !animFailed);
  // 若仅需静态单帧情绪，无过渡滑动直接定位到对应帧（不再轮播滑动！）
  const useExprSheet = Boolean(
    !isCustomOutfit && !useAnimatedWebp && preferExpression && effectiveExprSrc && !exprFailed,
  );
  const useStaticPortrait = Boolean(!useAnimatedWebp && !useExprSheet && effectivePortraitSrc && !imgFailed);

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-amber-400/25 bg-gradient-to-br ${character.accentGradient} ${className}`}
    >
      {useAnimatedWebp && effectiveAnimSrc ? (
        <img
          src={effectiveAnimSrc}
          alt={character.name}
          onError={() => setAnimFailed(true)}
          className="h-full w-full object-cover object-top"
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
          className="h-full w-full object-cover object-top"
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
