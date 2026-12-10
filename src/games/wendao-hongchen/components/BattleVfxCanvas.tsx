import { useEffect, useRef } from 'react';
import type { CombatCastEvent } from '../engine/combatEngine';

interface Props {
  cast: CombatCastEvent | null;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  color: string;
}

/**
 * 阴阳师式全屏战斗招式特效画布：
 * 剑气飞斩、九尾妖火弹道、太古真龙星渊龙息光柱、星陨奥义流星雨、灵韵回血光柱
 */
export function BattleVfxCanvas({ cast }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!cast) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;
    const fromLeft = cast.actorSide === 'ally';
    const startX = fromLeft ? w * 0.26 : w * 0.74;
    const endX = fromLeft ? w * 0.74 : w * 0.26;
    const midY = h * 0.46;

    const particles: Particle[] = [];
    const spawnBurst = (cx: number, cy: number, count: number, colors: string[], speed = 5.5) => {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.2 + Math.random() * speed;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 1.8 + Math.random() * 3.8,
          life: 1,
          maxLife: 24 + Math.random() * 20,
          color: colors[i % colors.length],
        });
      }
    };

    const startTime = performance.now();
    const duration = cast.vfx === 'dragon' || cast.vfx === 'ultimate' ? 880 : 620;
    let burstDone = false;
    let rafId = 0;

    const render = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      ctx.clearRect(0, 0, w, h);

      if (cast.vfx === 'slash') {
        // 飞驰星辉剑芒 + 十字斩击
        const curX = startX + (endX - startX) * Math.min(1, t * 2.1);
        if (t < 0.55) {
          ctx.save();
          ctx.strokeStyle = '#7dd3fc';
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 18;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(curX - (fromLeft ? 70 : -70), midY - 26);
          ctx.quadraticCurveTo(curX, midY, curX - (fromLeft ? 55 : -55), midY + 34);
          ctx.stroke();
          ctx.restore();
        }
        if (t >= 0.42 && !burstDone) {
          burstDone = true;
          spawnBurst(endX, midY, 26, ['#e0f2fe', '#7dd3fc', '#fcd34d'], 6.5);
        }
        if (t >= 0.42 && t < 0.82) {
          const alpha = 1 - (t - 0.42) / 0.4;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = '#fde68a';
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 22;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(endX - 65, midY - 55);
          ctx.lineTo(endX + 65, midY + 55);
          ctx.moveTo(endX + 55, midY - 45);
          ctx.lineTo(endX - 55, midY + 45);
          ctx.stroke();
          ctx.restore();
        }
      } else if (cast.vfx === 'flame') {
        // 九尾赤狐妖火 / 烈焰火球爆燃
        const prog = Math.min(1, t * 1.9);
        const curX = startX + (endX - startX) * prog;
        const curY = midY - Math.sin(prog * Math.PI) * 75;
        if (prog < 0.96) {
          const grad = ctx.createRadialGradient(curX, curY, 4, curX, curY, 34);
          grad.addColorStop(0, '#fef08a');
          grad.addColorStop(0.45, '#f97316');
          grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(curX, curY, 34, 0, Math.PI * 2);
          ctx.fill();
        }
        if (prog >= 0.9 && !burstDone) {
          burstDone = true;
          spawnBurst(endX, midY, 38, ['#fef08a', '#fb923c', '#ef4444', '#f43f5e'], 7.5);
        }
      } else if (cast.vfx === 'dragon') {
        // 太古星渊苍龙：横贯战场的金青龙息光柱 + 雷弧 + 扩散龙威光环
        const beamAlpha = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.25) / 0.75);
        ctx.save();
        ctx.globalAlpha = beamAlpha;
        const beamGrad = ctx.createLinearGradient(startX, midY, endX, midY);
        beamGrad.addColorStop(0, 'rgba(251, 191, 36, 0.95)');
        beamGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.95)');
        beamGrad.addColorStop(1, 'rgba(253, 224, 71, 0.9)');
        ctx.strokeStyle = beamGrad;
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 32;
        ctx.lineWidth = 26 * (1 - t * 0.45);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(startX, midY);
        ctx.lineTo(endX, midY);
        ctx.stroke();

        // 龙息电弧
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(startX, midY);
        for (let i = 1; i <= 8; i++) {
          const px = startX + ((endX - startX) * i) / 8;
          const py = midY + (Math.random() - 0.5) * 44;
          ctx.lineTo(px, py);
        }
        ctx.stroke();

        // 扩散震荡龙环
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(endX, midY, 20 + t * 140, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        if (!burstDone && t > 0.2) {
          burstDone = true;
          spawnBurst(endX, midY, 48, ['#fde047', '#38bdf8', '#ffffff', '#f59e0b'], 8.5);
        }
      } else if (cast.vfx === 'ultimate') {
        // 九霄星轨落：满天星陨流星雨
        const meteors = 7;
        for (let i = 0; i < meteors; i++) {
          const mt = Math.max(0, Math.min(1, t * 1.5 - i * 0.08));
          if (mt <= 0 || mt >= 1) continue;
          const tx = endX + (i - 3) * 38;
          const mx = tx - (fromLeft ? 130 : -130) * (1 - mt);
          const my = -30 + (midY + 45) * mt;
          ctx.save();
          ctx.strokeStyle = '#fde68a';
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 20;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(mx - (fromLeft ? 40 : -40), my - 46);
          ctx.stroke();
          ctx.restore();
        }
        if (t > 0.45 && !burstDone) {
          burstDone = true;
          spawnBurst(endX, midY, 46, ['#fef08a', '#fbbf24', '#38bdf8', '#c084fc'], 8);
        }
      } else if (cast.vfx === 'debuff') {
        // 幽微玄术紫阵禁锢
        const alpha = 1 - t;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#c084fc';
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 22;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(endX, midY, 85 * (1 - t * 0.45), 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.arc(endX, midY, 58, t * 4, t * 4 + Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        if (!burstDone) {
          burstDone = true;
          spawnBurst(endX, midY, 24, ['#d8b4fe', '#a855f7', '#f472b6'], 5);
        }
      } else if (cast.vfx === 'heal') {
        // 灵韵回血/护盾上升光柱
        const healX = fromLeft ? w * 0.25 : w * 0.75;
        const alpha = 1 - t;
        ctx.save();
        ctx.globalAlpha = alpha * 0.65;
        const colGrad = ctx.createLinearGradient(healX, midY + 90, healX, midY - 120);
        colGrad.addColorStop(0, 'rgba(52, 211, 153, 0.85)');
        colGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
        ctx.fillStyle = colGrad;
        ctx.fillRect(healX - 65, midY - 120, 130, 210);
        ctx.restore();
        if (!burstDone) {
          burstDone = true;
          spawnBurst(healX, midY + 20, 28, ['#6ee7b7', '#34d399', '#fef08a'], 4.5);
        }
      }

      // 更新粒子
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life += 1;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (alpha <= 0) continue;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (t < 1) {
        rafId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [cast]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-30 h-full w-full"
    />
  );
}
