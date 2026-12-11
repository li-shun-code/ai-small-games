import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Crosshair,
  Heart,
  Play,
  RotateCcw,
  Shield,
  Skull,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CyberFPSEngine, type FPSHudState } from './fpsEngine';
import { WEAPON_ORDER, WEAPONS } from './weapons';

const INITIAL_HUD: FPSHudState = {
  phase: 'ready',
  pointerLocked: false,
  hp: 100,
  maxHp: 100,
  shield: 50,
  maxShield: 50,
  weaponId: 'rifle',
  magAmmo: 30,
  reserveAmmo: 180,
  reloading: false,
  isAds: false,
  wave: 1,
  totalWaves: 5,
  enemiesRemaining: 0,
  score: 0,
  kills: 0,
  headshots: 0,
  hitmarker: 'none',
  damageFlash: 0,
  killFeed: [],
  waveBanner: '',
  radarBlips: [],
  spreadPx: 6,
};

export default function CyberFPSPage() {
  const navigate = useNavigate();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<CyberFPSEngine | null>(null);
  const [hud, setHud] = useState<FPSHudState>(INITIAL_HUD);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const engine = new CyberFPSEngine(el, setHud);
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const currentWeapon = WEAPONS[hud.weaponId];
  const isSniperScoped = hud.phase === 'playing' && hud.isAds && hud.weaponId === 'sniper';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#070d19] text-slate-100 select-none">
      {/* Three.js 3D FPS 渲染画布 */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* 受击红色边缘闪屏 */}
      {hud.damageFlash > 0.02 && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-75"
          style={{
            boxShadow: `inset 0 0 130px rgba(244, 63, 94, ${hud.damageFlash * 0.78})`,
          }}
        />
      )}

      {/* 磁轨狙击开镜遮罩 */}
      {isSniperScoped && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="h-[72vh] w-[72vh] rounded-full border-2 border-fuchsia-400/75 shadow-[0_0_0_9999px_rgba(4,7,14,0.88)]" />
          <div className="absolute h-px w-[72vh] bg-fuchsia-400/45" />
          <div className="absolute h-[72vh] w-px bg-fuchsia-400/45" />
          <div className="absolute h-2 w-2 rounded-full bg-fuchsia-400" />
        </div>
      )}

      {/* 动态准星 & 命中/爆头 X 反馈 */}
      {hud.phase === 'playing' && !isSniperScoped && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="relative h-10 w-10">
            {/* 四向准星线 */}
            <div
              className="absolute left-1/2 h-2.5 w-0.5 -translate-x-1/2 bg-cyan-300 shadow-[0_0_6px_#00f0ff]"
              style={{ bottom: `calc(50% + ${hud.spreadPx}px)` }}
            />
            <div
              className="absolute left-1/2 h-2.5 w-0.5 -translate-x-1/2 bg-cyan-300 shadow-[0_0_6px_#00f0ff]"
              style={{ top: `calc(50% + ${hud.spreadPx}px)` }}
            />
            <div
              className="absolute top-1/2 h-0.5 w-2.5 -translate-y-1/2 bg-cyan-300 shadow-[0_0_6px_#00f0ff]"
              style={{ right: `calc(50% + ${hud.spreadPx}px)` }}
            />
            <div
              className="absolute top-1/2 h-0.5 w-2.5 -translate-y-1/2 bg-cyan-300 shadow-[0_0_6px_#00f0ff]"
              style={{ left: `calc(50% + ${hud.spreadPx}px)` }}
            />
            <div className="absolute top-1/2 left-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />

            {/* 命中反馈 X */}
            {hud.hitmarker !== 'none' && (
              <div
                className={`absolute inset-0 flex items-center justify-center text-2xl font-black ${
                  hud.hitmarker === 'head'
                    ? 'scale-125 text-rose-500 drop-shadow-[0_0_10px_rgba(244,63,94,0.9)]'
                    : 'text-white'
                }`}
              >
                ×
              </div>
            )}
          </div>
        </div>
      )}

      {/* 顶部 HUD */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-4">
        <div className="pointer-events-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-cyan-400/35 bg-slate-950/75 text-slate-100 backdrop-blur hover:border-cyan-300"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="h-4 w-4 text-cyan-300" />
            返回大厅
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="border-cyan-400/35 bg-slate-950/75 text-slate-100 backdrop-blur"
            onClick={() => engineRef.current && setMuted(engineRef.current.toggleMute())}
          >
            {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-cyan-300" />}
          </Button>
        </div>

        {/* 中央波次与得分 */}
        {hud.phase !== 'ready' && (
          <div className="flex items-center gap-4 rounded-2xl border border-cyan-400/30 bg-slate-950/75 px-5 py-2 backdrop-blur-md">
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-widest text-cyan-300/80">波次</div>
              <div className="font-mono text-xl font-black text-white">
                {hud.wave}
                <span className="text-xs text-slate-400">/{hud.totalWaves}</span>
              </div>
            </div>
            <div className="h-7 w-px bg-white/15" />
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-widest text-rose-300/80">剩余敌军</div>
              <div className="font-mono text-xl font-black text-rose-400">{hud.enemiesRemaining}</div>
            </div>
            <div className="h-7 w-px bg-white/15" />
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-widest text-amber-300/80">战绩分</div>
              <div className="font-mono text-xl font-black text-amber-300">{hud.score}</div>
            </div>
          </div>
        )}

        {/* 右上角 2D 战术雷达 */}
        {hud.phase === 'playing' && (
          <div className="relative h-28 w-28 rounded-full border-2 border-cyan-400/45 bg-slate-950/80 shadow-[0_0_25px_rgba(0,240,255,0.2)] backdrop-blur">
            <div className="absolute inset-3 rounded-full border border-cyan-400/15" />
            <div className="absolute top-1/2 left-0 right-0 h-px bg-cyan-400/15" />
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-cyan-400/15" />
            {/* 玩家中心三角 */}
            <div className="absolute top-1/2 left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300 shadow-[0_0_8px_#00f0ff]" />
            {hud.radarBlips.map((b, i) => (
              <div
                key={i}
                className={`absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  b.kind === 'pickup'
                    ? 'bg-emerald-400'
                    : b.kind === 'heavy'
                      ? 'h-2.5 w-2.5 bg-fuchsia-400'
                      : 'bg-rose-500'
                }`}
                style={{
                  left: `${50 + b.x * 46}%`,
                  top: `${50 + b.y * 46}%`,
                }}
              />
            ))}
          </div>
        )}
      </header>

      {/* 波次提示横幅 */}
      {hud.waveBanner && hud.phase === 'playing' && (
        <div className="pointer-events-none absolute inset-x-0 top-24 z-20 flex justify-center">
          <div className="rounded-full border border-rose-400/50 bg-slate-950/85 px-6 py-1.5 text-sm font-bold tracking-wider text-rose-200 shadow-[0_0_24px_rgba(244,63,94,0.35)]">
            {hud.waveBanner}
          </div>
        </div>
      )}

      {/* 右侧击杀播报 */}
      {hud.phase === 'playing' && hud.killFeed.length > 0 && (
        <div className="pointer-events-none absolute top-36 right-4 z-20 flex flex-col items-end gap-1.5">
          {hud.killFeed.map((msg, i) => (
            <div
              key={`${msg}-${i}`}
              className="rounded-lg border border-white/10 bg-slate-950/75 px-3 py-1 text-xs font-medium text-slate-200 backdrop-blur"
            >
              {msg}
            </div>
          ))}
        </div>
      )}

      {/* 左下角：生命值 & 能量护盾 */}
      {hud.phase === 'playing' && (
        <div className="pointer-events-none absolute bottom-5 left-5 z-20 w-60 rounded-2xl border border-cyan-400/30 bg-slate-950/80 p-3.5 backdrop-blur-md">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1 font-semibold text-cyan-300">
              <Shield className="h-3.5 w-3.5" />
              护盾
            </span>
            <span className="font-mono font-bold text-cyan-200">{hud.shield}</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-cyan-400 transition-all duration-100"
              style={{ width: `${(hud.shield / hud.maxShield) * 100}%` }}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1 font-semibold text-emerald-300">
              <Heart className="h-3.5 w-3.5" />
              生命
            </span>
            <span className="font-mono font-bold text-white">{hud.hp}</span>
          </div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full transition-all duration-100 ${
                hud.hp < 35 ? 'bg-rose-500' : 'bg-emerald-400'
              }`}
              style={{ width: `${(hud.hp / hud.maxHp) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* 右下角：弹药与 1/2/3 武器栏 */}
      {hud.phase === 'playing' && (
        <div className="pointer-events-none absolute right-5 bottom-5 z-20 flex flex-col items-end gap-2">
          <div className="rounded-2xl border border-cyan-400/30 bg-slate-950/80 px-4 py-3 text-right backdrop-blur-md">
            <div className="text-xs font-semibold text-cyan-300">{currentWeapon.name}</div>
            <div className="mt-0.5 font-mono text-3xl font-black text-white">
              {hud.reloading ? (
                <span className="text-lg text-amber-300">换弹中...</span>
              ) : (
                <>
                  <span className={hud.magAmmo <= 5 ? 'text-rose-400' : 'text-white'}>{hud.magAmmo}</span>
                  <span className="mx-1 text-base text-slate-500">/</span>
                  <span className="text-lg text-slate-300">{hud.reserveAmmo}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex gap-1.5">
            {WEAPON_ORDER.map((id) => {
              const w = WEAPONS[id];
              const active = hud.weaponId === id;
              return (
                <div
                  key={id}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold backdrop-blur ${
                    active
                      ? 'border-cyan-300 bg-cyan-500/25 text-white'
                      : 'border-white/15 bg-slate-950/70 text-slate-400'
                  }`}
                >
                  [{w.slot}] {w.name.slice(0, 4)}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 开始界面 */}
      {hud.phase === 'ready' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[3px]">
          <div className="w-full max-w-lg rounded-3xl border border-cyan-400/40 bg-slate-950/92 p-7 text-center shadow-[0_0_60px_rgba(0,240,255,0.2)]">
            <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
              <Crosshair className="h-3.5 w-3.5" />
              Three.js 第一人称 3D 枪战
            </div>
            <h1 className="bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400 bg-clip-text text-4xl font-black tracking-wider text-transparent">
              星际突击：零号防线
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              在霓虹战术竞技场抵御 5 波机械敌军！自由切换步枪、霰弹、磁轨狙击枪，瞄准敌军发光头盔触发 2 倍爆头暴击，利用掩体与护盾回复存活到最后。
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-slate-900/75 p-3 text-left text-xs text-slate-300">
              <div><span className="font-bold text-cyan-300">WASD + Space</span>：移动 / 跳跃 / Shift 冲刺</div>
              <div><span className="font-bold text-cyan-300">左键 / 右键</span>：开火 / 开镜瞄准</div>
              <div><span className="font-bold text-amber-300">1 / 2 / 3 或滚轮</span>：切换三把主武器</div>
              <div><span className="font-bold text-rose-300">R / ESC</span>：手动换弹 / 暂停解锁鼠标</div>
            </div>
            <Button
              size="lg"
              className="mt-6 w-full gap-2 bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-base font-bold text-white shadow-[0_0_30px_rgba(0,240,255,0.3)] hover:from-cyan-400 hover:to-fuchsia-400"
              onClick={() => engineRef.current?.startGame()}
            >
              <Play className="h-5 w-5" />
              进入战场（锁定鼠标视角）
            </Button>
          </div>
        </div>
      )}

      {/* 暂停界面（按 ESC 解锁指针后自动弹出） */}
      {hud.phase === 'paused' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-cyan-400/35 bg-slate-950/95 p-6 text-center">
            <h2 className="text-2xl font-bold text-white">战斗暂停</h2>
            <p className="mt-1 text-xs text-slate-400">点击继续将重新锁定鼠标准星</p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Button
                className="gap-2 bg-cyan-500 font-bold text-slate-950 hover:bg-cyan-400"
                onClick={() => engineRef.current?.resumeGame()}
              >
                <Play className="h-4 w-4" />
                继续战斗
              </Button>
              <Button
                variant="outline"
                className="gap-2 border-white/20 bg-slate-900 text-slate-100 hover:bg-slate-800"
                onClick={() => engineRef.current?.startGame()}
              >
                <RotateCcw className="h-4 w-4" />
                重新开局
              </Button>
              <Button
                variant="ghost"
                className="text-slate-400 hover:text-white"
                onClick={() => navigate('/')}
              >
                返回星河游坊
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 胜利 / 阵亡结算 */}
      {(hud.phase === 'victory' || hud.phase === 'gameover') && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border border-cyan-400/45 bg-slate-950/95 p-7 text-center shadow-[0_0_70px_rgba(0,240,255,0.25)]">
            {hud.phase === 'victory' ? (
              <Trophy className="mx-auto h-12 w-12 text-amber-400" />
            ) : (
              <Skull className="mx-auto h-12 w-12 text-rose-500" />
            )}
            <h2 className="mt-2 text-3xl font-black text-white">
              {hud.phase === 'victory' ? '防线守卫成功！' : '防线失守 · 战死沙场'}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {hud.phase === 'victory'
                ? '你已击退全部 5 波机械军团！'
                : `倒在第 ${hud.wave} / ${hud.totalWaves} 波攻势中`}
            </p>
            <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-slate-900/75 p-4">
              <div>
                <div className="text-[11px] text-slate-400">最终得分</div>
                <div className="mt-1 font-mono text-lg font-bold text-amber-300">{hud.score}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">总击杀</div>
                <div className="mt-1 font-mono text-lg font-bold text-cyan-300">{hud.kills}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">爆头次数</div>
                <div className="mt-1 font-mono text-lg font-bold text-rose-400">{hud.headshots}</div>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <Button
                className="flex-1 gap-2 bg-gradient-to-r from-cyan-500 to-fuchsia-500 font-bold text-white"
                onClick={() => engineRef.current?.startGame()}
              >
                <RotateCcw className="h-4 w-4" />
                再战一局
              </Button>
              <Button
                variant="outline"
                className="border-white/20 bg-slate-900 text-slate-100 hover:bg-slate-800"
                onClick={() => navigate('/')}
              >
                返回大厅
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
