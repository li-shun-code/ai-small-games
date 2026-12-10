import { useEffect, useRef, useState } from 'react';
import { MAP_SCENE_BY_ID } from '../data/mainQuests';
import { usePortraitStore } from '../store/usePortraitStore';
import type { SceneId } from '../types';

interface Props {
  location: string;
  sceneId?: SceneId | null;
  isTitleScreen?: boolean;
}

interface SceneConfig {
  bgKey: string;
  bgUrl?: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  glowColor: string;
  particleColor: string;
  isSnow?: boolean;
}

function getLocationConfig(
  location: string,
  sceneId?: SceneId | null,
  isTitleScreen?: boolean,
): SceneConfig {
  if (isTitleScreen) {
    return {
      bgKey: 'cover',
      skyTop: '#060a16',
      skyMid: '#101b34',
      skyBottom: '#0b1020',
      glowColor: 'rgba(216, 173, 88, 0.24)',
      particleColor: 'rgba(253, 230, 138, 0.85)',
    };
  }

  const sceneDef = sceneId ? MAP_SCENE_BY_ID[sceneId] : undefined;
  const bgKey = sceneDef
    ? sceneDef.bgUrl.split('/').pop()?.replace(/\.webp$/, '') || 'bg_taisu_terrace'
    : 'bg_taisu_terrace';

  if (location.includes('百草') || location.includes('悬圃') || location.includes('竹林')) {
    return {
      bgKey,
      bgUrl: sceneDef?.bgUrl,
      skyTop: '#071618',
      skyMid: '#0e2a2c',
      skyBottom: '#10221e',
      glowColor: 'rgba(52, 211, 153, 0.22)',
      particleColor: 'rgba(167, 243, 208, 0.82)',
    };
  }
  if (
    location.includes('沧溟') ||
    location.includes('海市') ||
    location.includes('蜃楼') ||
    location.includes('夜市') ||
    location.includes('茶寮')
  ) {
    return {
      bgKey,
      bgUrl: sceneDef?.bgUrl,
      skyTop: '#0d091c',
      skyMid: '#1f1538',
      skyBottom: '#151029',
      glowColor: 'rgba(251, 191, 36, 0.22)',
      particleColor: 'rgba(253, 224, 71, 0.8)',
    };
  }
  if (location.includes('剑雪') || location.includes('寒潭')) {
    return {
      bgKey,
      bgUrl: sceneDef?.bgUrl,
      skyTop: '#08111f',
      skyMid: '#12243b',
      skyBottom: '#0c1626',
      glowColor: 'rgba(125, 211, 252, 0.24)',
      particleColor: 'rgba(224, 242, 254, 0.9)',
      isSnow: true,
    };
  }
  if (location.includes('绯月') || location.includes('血月') || location.includes('烬火') || location.includes('赤炎') || location.includes('演武')) {
    return {
      bgKey,
      bgUrl: sceneDef?.bgUrl,
      skyTop: '#16070f',
      skyMid: '#2a0f1c',
      skyBottom: '#100712',
      glowColor: 'rgba(244, 63, 94, 0.24)',
      particleColor: 'rgba(251, 146, 60, 0.85)',
    };
  }
  if (location.includes('幽微') || location.includes('藏经') || location.includes('天机')) {
    return {
      bgKey,
      bgUrl: sceneDef?.bgUrl,
      skyTop: '#060d1f',
      skyMid: '#0e1e3a',
      skyBottom: '#091224',
      glowColor: 'rgba(56, 189, 248, 0.24)',
      particleColor: 'rgba(186, 230, 253, 0.85)',
    };
  }
  return {
    bgKey,
    bgUrl: sceneDef?.bgUrl,
    skyTop: '#060a16',
    skyMid: '#101b34',
    skyBottom: '#0b1020',
    glowColor: 'rgba(216, 173, 88, 0.22)',
    particleColor: 'rgba(253, 230, 138, 0.82)',
  };
}

/**
 * 实拍影视级全屏场景底图 + 轻量 60fps 漂浮星尘/落雪粒子层（待生图场景自动优雅呈现水墨氛围占位）
 */
export function SceneCanvasBackdrop({ location, sceneId, isTitleScreen = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const customMap = usePortraitStore((s) => s.customMap);
  const config = getLocationConfig(location, sceneId, isTitleScreen);
  const effectiveBgUrl =
    customMap[config.bgKey] || config.bgUrl || `./assets/games/wendao-hongchen/${config.bgKey}.webp`;
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    setImgLoaded(false);
  }, [effectiveBgUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 48 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 0.9 + Math.random() * 2.2,
      vx: config.isSnow ? -0.4 + Math.random() * 0.25 : (Math.random() - 0.5) * 0.22,
      vy: config.isSnow ? 0.45 + Math.random() * 0.65 : -(0.12 + Math.random() * 0.35),
      phase: Math.random() * Math.PI * 2,
    }));

    let tick = 0;
    const draw = () => {
      tick += 0.014;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        } else if (p.y > h + 10) {
          p.y = -10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(tick * 3 + p.phase));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = config.particleColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [config.isSnow, config.particleColor]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${config.skyTop} 0%, ${config.skyMid} 55%, ${config.skyBottom} 100%)`,
      }}
    >
      <img
        src={effectiveBgUrl}
        alt={location}
        onLoad={() => setImgLoaded(true)}
        onError={() => setImgLoaded(false)}
        className={`h-full w-full object-cover transition-opacity duration-700 ${
          imgLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 35%, rgba(6,10,22,0.12) 0%, rgba(6,10,22,0.62) 72%, rgba(5,8,18,0.92) 100%)',
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
