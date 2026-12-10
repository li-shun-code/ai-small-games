import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { DUAL_CULTIVATION_THEMES } from '../data/cultivationSystems';
import type { CauldronTier, CharacterId, SceneId } from '../types';

export type PhaserStageMode = 'scene' | 'dual_cultivation' | 'alchemy_cauldron';

export interface PhaserStageProps {
  mode: PhaserStageMode;
  sceneId?: SceneId | null;
  dualCharId?: CharacterId | null;
  cauldronTier?: CauldronTier;
  fireIntensity?: number; // 0~100
  alchemyOutcome?: 'idle' | 'legendary' | 'normal' | 'exploded';
  className?: string;
}

interface StageSharedState {
  mode: PhaserStageMode;
  sceneId: SceneId | null;
  dualCharId: CharacterId | null;
  cauldronTier: CauldronTier;
  fireIntensity: number;
  alchemyOutcome: 'idle' | 'legendary' | 'normal' | 'exploded';
}

interface ParticleDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  color: number;
}

function getScenePalette(sceneId: SceneId | null): { primary: number; secondary: number; drift: 'fall' | 'rise' | 'float' } {
  switch (sceneId) {
    case 'snow_sword_peak':
      return { primary: 0xe0f2fe, secondary: 0x7dd3fc, drift: 'fall' };
    case 'herb_garden':
      return { primary: 0x6ee7b7, secondary: 0xfde68a, drift: 'float' };
    case 'mirage_market':
    case 'tianji_workshop':
      return { primary: 0xfbbf24, secondary: 0xfb923c, drift: 'rise' };
    case 'feiyue_main_hall':
    case 'blood_moon_altar':
      return { primary: 0xf43f5e, secondary: 0xc084fc, drift: 'rise' };
    case 'wild_bamboo_forest':
    case 'wild_star_abyss':
      return { primary: 0x38bdf8, secondary: 0x818cf8, drift: 'float' };
    default:
      return { primary: 0xfde68a, secondary: 0x93c5fd, drift: 'float' };
  }
}

export function PhaserStageCanvas({
  mode,
  sceneId = null,
  dualCharId = null,
  cauldronTier = 'bronze_cracked',
  fireIntensity = 50,
  alchemyOutcome = 'idle',
  className = '',
}: PhaserStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sharedRef = useRef<StageSharedState>({
    mode,
    sceneId,
    dualCharId,
    cauldronTier,
    fireIntensity,
    alchemyOutcome,
  });

  useEffect(() => {
    sharedRef.current = {
      mode,
      sceneId,
      dualCharId,
      cauldronTier,
      fireIntensity,
      alchemyOutcome,
    };
  }, [mode, sceneId, dualCharId, cauldronTier, fireIntensity, alchemyOutcome]);

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;

    const stateRef = sharedRef;

    class WendaoPhaserScene extends Phaser.Scene {
      private gfx!: Phaser.GameObjects.Graphics;
      private particles: ParticleDot[] = [];
      private elapsed = 0;

      constructor() {
        super('WendaoStage');
      }

      create() {
        this.gfx = this.add.graphics();
        this.initParticles();
      }

      private initParticles() {
        const w = this.scale.width || 960;
        const h = this.scale.height || 540;
        const st = stateRef.current;
        const count = st.mode === 'scene' ? 38 : 64;
        this.particles = [];
        for (let i = 0; i < count; i += 1) {
          this.particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 28,
            vy: (Math.random() - 0.5) * 28,
            size: 1.5 + Math.random() * 3.2,
            alpha: 0.25 + Math.random() * 0.65,
            phase: Math.random() * Math.PI * 2,
            color: 0xfde68a,
          });
        }
      }

      update(_time: number, delta: number) {
        const dt = Math.min(0.05, delta / 1000);
        this.elapsed += dt;
        const w = this.scale.width || 960;
        const h = this.scale.height || 540;
        const st = stateRef.current;

        this.gfx.clear();

        if (st.mode === 'scene') {
          this.renderSceneMode(w, h, dt, st);
        } else if (st.mode === 'dual_cultivation') {
          this.renderDualCultivationMode(w, h, dt, st);
        } else {
          this.renderAlchemyCauldronMode(w, h, dt, st);
        }
      }

      private renderSceneMode(w: number, h: number, dt: number, st: StageSharedState) {
        const pal = getScenePalette(st.sceneId);
        for (let i = 0; i < this.particles.length; i += 1) {
          const p = this.particles[i];
          const color = i % 2 === 0 ? pal.primary : pal.secondary;
          if (pal.drift === 'fall') {
            p.x += Math.sin(this.elapsed * 0.9 + p.phase) * 18 * dt;
            p.y += (22 + p.size * 8) * dt;
          } else if (pal.drift === 'rise') {
            p.x += Math.sin(this.elapsed * 1.4 + p.phase) * 22 * dt;
            p.y -= (24 + p.size * 7) * dt;
          } else {
            p.x += Math.cos(this.elapsed * 0.6 + p.phase) * 16 * dt;
            p.y += Math.sin(this.elapsed * 0.8 + p.phase) * 14 * dt;
          }

          if (p.y > h + 10) p.y = -8;
          if (p.y < -10) p.y = h + 8;
          if (p.x > w + 10) p.x = -8;
          if (p.x < -10) p.x = w + 8;

          const twinkle = 0.55 + 0.45 * Math.sin(this.elapsed * 2.2 + p.phase);
          this.gfx.fillStyle(color, p.alpha * twinkle * 0.65);
          this.gfx.fillCircle(p.x, p.y, p.size);
        }
      }

      private renderDualCultivationMode(w: number, h: number, dt: number, st: StageSharedState) {
        const theme =
          (st.dualCharId && DUAL_CULTIVATION_THEMES[st.dualCharId]) ||
          DUAL_CULTIVATION_THEMES.shen_yanqiu;
        const cx = w * 0.5;
        const cy = h * 0.52;
        const baseR = Math.min(w, h) * 0.34;
        const pulse = 1 + Math.sin(this.elapsed * 2.2) * 0.05;

        // 外层灵阵光环
        this.gfx.lineStyle(2.5, theme.primaryColor, 0.55);
        this.gfx.strokeCircle(cx, cy, baseR * pulse);
        this.gfx.lineStyle(1.5, theme.secondaryColor, 0.38);
        this.gfx.strokeCircle(cx, cy, baseR * 0.78 * (2 - pulse));

        // 旋转八卦/星轨八芒阵纹
        const spokes = theme.particleStyle === 'lotus' ? 12 : 8;
        for (let i = 0; i < spokes; i += 1) {
          const angle = (i / spokes) * Math.PI * 2 + this.elapsed * 0.55;
          const x1 = cx + Math.cos(angle) * baseR * 0.72;
          const y1 = cy + Math.sin(angle) * baseR * 0.72;
          const x2 = cx + Math.cos(angle) * baseR * 1.06;
          const y2 = cy + Math.sin(angle) * baseR * 1.06;
          this.gfx.lineStyle(1.4, i % 2 === 0 ? theme.primaryColor : theme.secondaryColor, 0.5);
          this.gfx.lineBetween(x1, y1, x2, y2);

          // 阵眼灵珠
          this.gfx.fillStyle(theme.secondaryColor, 0.8);
          this.gfx.fillCircle(x2, y2, 3.2);
        }

        // 阴阳双鱼缠绕光流
        const orbitR = baseR * 0.48;
        for (let k = 0; k < 2; k += 1) {
          const dir = k === 0 ? 1 : -1;
          const headAngle = this.elapsed * 1.9 + k * Math.PI;
          const color = k === 0 ? theme.primaryColor : theme.secondaryColor;
          for (let trail = 0; trail < 14; trail += 1) {
            const a = headAngle - trail * 0.14 * dir;
            const r = orbitR + Math.sin(this.elapsed * 3 + trail * 0.4) * 10;
            const tx = cx + Math.cos(a) * r;
            const ty = cy + Math.sin(a) * r * 0.72;
            const alpha = Math.max(0.05, 0.85 - trail * 0.058);
            const radius = Math.max(2, 10 - trail * 0.55);
            this.gfx.fillStyle(color, alpha);
            this.gfx.fillCircle(tx, ty, radius);
          }
        }

        // 角色专属粒子飞舞
        for (let i = 0; i < this.particles.length; i += 1) {
          const p = this.particles[i];
          const color = i % 2 === 0 ? theme.primaryColor : theme.secondaryColor;
          const dx = cx - p.x;
          const dy = cy - p.y;
          const dist = Math.hypot(dx, dy) || 1;
          const angle = Math.atan2(dy, dx) + 1.32;
          const speed = theme.particleStyle === 'flame' ? 68 : 42;
          p.x += Math.cos(angle) * speed * dt;
          p.y += Math.sin(angle) * speed * dt - (theme.particleStyle === 'flame' ? 18 * dt : 0);

          if (dist < 18 || p.x < -20 || p.x > w + 20 || p.y < -20 || p.y > h + 20) {
            const spawnA = Math.random() * Math.PI * 2;
            const spawnR = baseR * (0.95 + Math.random() * 0.65);
            p.x = cx + Math.cos(spawnA) * spawnR;
            p.y = cy + Math.sin(spawnA) * spawnR;
          }

          const twinkle = 0.5 + 0.5 * Math.sin(this.elapsed * 3.5 + p.phase);
          this.gfx.fillStyle(color, p.alpha * twinkle);
          if (theme.particleStyle === 'petals' || theme.particleStyle === 'butterflies') {
            this.gfx.fillEllipse(p.x, p.y, p.size * 2.4, p.size * 1.2);
          } else {
            this.gfx.fillCircle(p.x, p.y, p.size * 1.15);
          }
        }
      }

      private renderAlchemyCauldronMode(w: number, h: number, dt: number, st: StageSharedState) {
        const cx = w * 0.5;
        const cy = h * 0.58;
        const intensity = Math.max(0, Math.min(100, st.fireIntensity));
        const inGoldZone = intensity >= 38 && intensity <= 62;
        const isDanger = intensity >= 76 || st.alchemyOutcome === 'exploded';

        const cauldronColor =
          st.cauldronTier === 'taisu_ancient'
            ? 0xfacc15
            : st.cauldronTier === 'crimson_xuan'
              ? 0xf97316
              : 0x64748b;
        const bodyFill =
          st.cauldronTier === 'taisu_ancient'
            ? 0x2d2107
            : st.cauldronTier === 'crimson_xuan'
              ? 0x38130a
              : 0x1e293b;

        // 底部地火光晕
        const fireColor = isDanger ? 0xef4444 : inGoldZone ? 0xfbbf24 : 0x38bdf8;
        const fireRadius = 46 + intensity * 0.55 + Math.sin(this.elapsed * 9) * 5;
        this.gfx.fillStyle(fireColor, 0.25);
        this.gfx.fillEllipse(cx, cy + 56, fireRadius * 2.2, fireRadius * 0.72);

        // 三足丹炉主体
        const shakeX = isDanger ? Math.sin(this.elapsed * 42) * 3.5 : 0;
        const bx = cx + shakeX;

        // 炉足
        this.gfx.fillStyle(cauldronColor, 0.85);
        this.gfx.fillRoundedRect(bx - 46, cy + 28, 12, 34, 4);
        this.gfx.fillRoundedRect(bx + 34, cy + 28, 12, 34, 4);
        this.gfx.fillRoundedRect(bx - 6, cy + 32, 12, 30, 4);

        // 炉腹
        this.gfx.fillStyle(bodyFill, 0.96);
        this.gfx.lineStyle(3, cauldronColor, 0.95);
        this.gfx.fillEllipse(bx, cy + 2, 128, 86);
        this.gfx.strokeEllipse(bx, cy + 2, 128, 86);

        // 炉口与炉耳
        this.gfx.strokeEllipse(bx, cy - 34, 88, 22);
        this.gfx.lineStyle(2.5, cauldronColor, 0.85);
        this.gfx.strokeCircle(bx - 68, cy - 10, 12);
        this.gfx.strokeCircle(bx + 68, cy - 10, 12);

        // 炉身发光铭文
        this.gfx.lineStyle(2, fireColor, inGoldZone ? 0.9 : 0.45);
        this.gfx.strokeCircle(bx, cy + 4, 22 + Math.sin(this.elapsed * 4) * 2);

        // 升腾丹火 / 药气粒子
        for (let i = 0; i < this.particles.length; i += 1) {
          const p = this.particles[i];
          const speedMult = 0.6 + intensity / 45;
          p.y -= (36 + p.size * 12) * speedMult * dt;
          p.x += Math.sin(this.elapsed * 5 + p.phase) * 24 * dt;

          if (p.y < cy - 115 || p.y > h) {
            p.x = bx + (Math.random() - 0.5) * 90;
            p.y = cy + 48 - Math.random() * 25;
          }

          const pColor =
            st.alchemyOutcome === 'exploded'
              ? i % 2 === 0
                ? 0xef4444
                : 0x94a3b8
              : st.alchemyOutcome === 'legendary'
                ? 0xfde047
                : i % 3 === 0
                  ? cauldronColor
                  : fireColor;
          this.gfx.fillStyle(pColor, 0.72);
          this.gfx.fillCircle(p.x, p.y, p.size * (isDanger ? 1.4 : 1.0));
        }

        // 极品丹金光环 / 炸炉冲击波
        if (st.alchemyOutcome === 'legendary') {
          this.gfx.lineStyle(3, 0xfde047, 0.85);
          this.gfx.strokeCircle(bx, cy - 28, 45 + Math.sin(this.elapsed * 6) * 10);
        } else if (st.alchemyOutcome === 'exploded') {
          this.gfx.lineStyle(4, 0xef4444, 0.8);
          this.gfx.strokeCircle(bx, cy - 10, 68 + Math.sin(this.elapsed * 10) * 14);
        }
      }
    }

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: parent.clientWidth || 800,
      height: parent.clientHeight || 450,
      transparent: true,
      antialias: true,
      banner: false,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [WendaoPhaserScene],
    });

    return () => {
      game.destroy(true);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none h-full w-full overflow-hidden ${className}`}
    />
  );
}
