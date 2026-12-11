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
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CyberFPSEngine, type FPSHudState } from './fpsEngine';
import { OPERATOR_BY_ID, OPERATORS } from './operators';
import { WEAPON_ORDER, WEAPONS } from './weapons';

const INITIAL_HUD: FPSHudState = {
  phase: 'ready',
  pointerLocked: false,
  operatorId: 'ayane',
  skillCooldown: 0,
  skillActiveTimer: 0,
  hp: 100,
  maxHp: 100,
  shield: 60,
  maxShield: 60,
  weaponId: 'rifle',
  magAmmo: 32,
  reserveAmmo: 192,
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

function OperatorAvatar({
  url,
  name,
  accent,
  className = '',
}: {
  url: string;
  name: string;
  accent: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-900 text-center ${className}`}
        style={{ backgroundImage: `linear-gradient(135deg, ${accent}33, #0f172a)` }}
      >
        <Sparkles className="h-6 w-6" style={{ color: accent }} />
        <span className="mt-1 text-[11px] font-bold text-white">{name.slice(-2)}</span>
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={name}
      onError={() => setFailed(true)}
      className={`object-cover object-top ${className}`}
    />
  );
}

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
  const currentOp = OPERATOR_BY_ID[hud.operatorId];
  const isSniperScoped = hud.phase === 'playing' && hud.isAds && hud.weaponId === 'sniper';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0f172a] text-slate-100 select-none">
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {hud.damageFlash > 0.02 && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-75"
          style={{
            boxShadow: `inset 0 0 130px rgba(244, 63, 94, ${hud.damageFlash * 0.78})`,
          }}
        />
      )}

      {/* 技能激活全屏霓虹光晕 */}
      {hud.phase === 'playing' && hud.skillActiveTimer > 0 && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{ boxShadow: `inset 0 0 90px ${currentOp.accentColor}55` }}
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

      {/* 动态准星 & 命中/爆头 X */}
      {hud.phase === 'playing' && !isSniperScoped && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="relative h-10 w-10">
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

        {hud.phase !== 'ready' && (
          <div className="flex items-center gap-4 rounded-2xl border border-pink-400/30 bg-slate-950/75 px-5 py-2 backdrop-blur-md">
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

        {hud.phase === 'playing' && (
          <div className="relative h-28 w-28 rounded-full border-2 border-cyan-400/45 bg-slate-950/80 shadow-[0_0_25px_rgba(0,240,255,0.2)] backdrop-blur">
            <div className="absolute inset-3 rounded-full border border-cyan-400/15" />
            <div className="absolute top-1/2 left-0 right-0 h-px bg-cyan-400/15" />
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-cyan-400/15" />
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
                style={{ left: `${50 + b.x * 46}%`, top: `${50 + b.y * 46}%` }}
              />
            ))}
          </div>
        )}
      </header>

      {hud.waveBanner && hud.phase === 'playing' && (
        <div className="pointer-events-none absolute inset-x-0 top-24 z-20 flex justify-center">
          <div className="rounded-full border border-pink-400/50 bg-slate-950/85 px-6 py-1.5 text-sm font-bold tracking-wider text-pink-200 shadow-[0_0_24px_rgba(244,114,182,0.35)]">
            {hud.waveBanner}
          </div>
        </div>
      )}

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

      {/* 左下角：二次元女特工立绘 + 生命/护盾 + E 主动技能 */}
      {hud.phase === 'playing' && (
        <div className="pointer-events-none absolute bottom-5 left-5 z-20 flex items-end gap-3">
          <div className="h-24 w-20 overflow-hidden rounded-2xl border-2 bg-slate-950 shadow-xl" style={{ borderColor: currentOp.accentColor }}>
            <OperatorAvatar
              url={currentOp.portraitUrl}
              name={currentOp.name}
              accent={currentOp.accentColor}
              className="h-full w-full"
            />
          </div>

          <div className="w-60 rounded-2xl border border-white/15 bg-slate-950/80 p-3 backdrop-blur-md">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-bold text-white">{currentOp.name}</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                  hud.skillActiveTimer > 0
                    ? 'bg-amber-400 text-slate-950'
                    : hud.skillCooldown > 0
                      ? 'bg-slate-800 text-slate-400'
                      : 'bg-cyan-400 text-slate-950'
                }`}
              >
                {hud.skillActiveTimer > 0
                  ? `${currentOp.skillName} ${hud.skillActiveTimer}s`
                  : hud.skillCooldown > 0
                    ? `[E] 冷却 ${hud.skillCooldown}s`
                    : `[E] ${currentOp.skillName} 就绪`}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1 font-semibold text-cyan-300">
                <Shield className="h-3 w-3" />
                护盾
              </span>
              <span className="font-mono font-bold text-cyan-200">{hud.shield}</span>
            </div>
            <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-cyan-400 transition-all duration-100"
                style={{ width: `${(hud.shield / hud.maxShield) * 100}%` }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1 font-semibold text-emerald-300">
                <Heart className="h-3 w-3" />
                生命
              </span>
              <span className="font-mono font-bold text-white">{hud.hp}</span>
            </div>
            <div className="mt-0.5 h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-all duration-100 ${
                  hud.hp < 35 ? 'bg-rose-500' : 'bg-emerald-400'
                }`}
                style={{ width: `${(hud.hp / hud.maxHp) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 右下角：弹药与 1-6 六类武器栏 */}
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

          <div className="flex flex-wrap justify-end gap-1">
            {WEAPON_ORDER.map((id) => {
              const w = WEAPONS[id];
              const active = hud.weaponId === id;
              return (
                <div
                  key={id}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-semibold backdrop-blur ${
                    active
                      ? 'border-pink-300 bg-pink-500/30 text-white'
                      : 'border-white/15 bg-slate-950/75 text-slate-400'
                  }`}
                >
                  [{w.slot}] {w.shortName}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 二次元女特工选人 + 出击界面（上方留白实时展示 3D 二次元角色建模） */}
      {hud.phase === 'ready' && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-end justify-center overflow-y-auto bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent p-4 pb-5">
          <div className="pointer-events-auto w-full max-w-4xl rounded-3xl border border-pink-400/40 bg-slate-950/82 p-4 shadow-[0_0_60px_rgba(244,114,182,0.2)] backdrop-blur-md sm:p-5">
            <div className="text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-pink-400/40 bg-pink-500/15 px-3 py-1 text-xs font-semibold text-pink-300">
                <Crosshair className="h-3.5 w-3.5" />
                Three.js 卡通渲染 3D 二次元枪战 · 4 位女特工 × 6 类武器
              </div>
              <h1 className="mt-2 bg-gradient-to-r from-cyan-300 via-white to-pink-400 bg-clip-text text-3xl font-black tracking-wider text-transparent sm:text-4xl">
                星穹特工：绯色防线
              </h1>
            </div>

            {/* 4 位二次元女特工卡片 */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {OPERATORS.map((op) => {
                const active = op.id === hud.operatorId;
                return (
                  <button
                    key={op.id}
                    onClick={() => engineRef.current?.setOperator(op.id)}
                    className={`group overflow-hidden rounded-2xl border text-left transition ${
                      active
                        ? 'border-pink-400 bg-pink-500/15 shadow-[0_0_25px_rgba(244,114,182,0.28)]'
                        : 'border-white/10 bg-slate-900/75 hover:border-white/30'
                    }`}
                  >
                    <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                      <OperatorAvatar
                        url={op.portraitUrl}
                        name={op.name}
                        accent={op.accentColor}
                        className="h-full w-full transition duration-300 group-hover:scale-105"
                      />
                      <span
                        className="absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-bold text-slate-950"
                        style={{ backgroundColor: op.accentColor }}
                      >
                        {op.role}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <div className="text-sm font-bold text-white">{op.name}</div>
                      <div className="mt-0.5 text-[11px] text-cyan-300">
                        默认：{WEAPONS[op.defaultWeapon].shortName}
                      </div>
                      <div className="mt-1 line-clamp-2 text-[10px] leading-4 text-slate-400">
                        [E] {op.skillName}：{op.skillDesc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/75 p-4 sm:flex-row">
              <div className="text-left text-xs leading-6 text-slate-300">
                <div className="font-bold text-white">
                  {currentOp.name} <span className="ml-1 font-normal text-pink-300">{currentOp.quote}</span>
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  <span className="text-cyan-300">WASD/Space/Shift</span> 移动跳跃 ·{' '}
                  <span className="text-cyan-300">左键/右键</span> 射击开镜 ·{' '}
                  <span className="text-amber-300">1-6/滚轮</span> 切换 6 类武器 ·{' '}
                  <span className="text-pink-300">E</span> 释放特工大招
                </div>
              </div>

              <Button
                size="lg"
                className="w-full shrink-0 gap-2 bg-gradient-to-r from-pink-500 to-cyan-500 px-7 text-base font-bold text-white shadow-[0_0_30px_rgba(244,114,182,0.3)] hover:from-pink-400 hover:to-cyan-400 sm:w-auto"
                onClick={() => engineRef.current?.startGame()}
              >
                <Play className="h-5 w-5" />
                以 {currentOp.name.slice(-2)} 出击
              </Button>
            </div>
          </div>
        </div>
      )}

      {hud.phase === 'paused' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-pink-400/35 bg-slate-950/95 p-6 text-center">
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

      {(hud.phase === 'victory' || hud.phase === 'gameover') && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border border-pink-400/45 bg-slate-950/95 p-7 text-center shadow-[0_0_70px_rgba(244,114,182,0.25)]">
            {hud.phase === 'victory' ? (
              <Trophy className="mx-auto h-12 w-12 text-amber-400" />
            ) : (
              <Skull className="mx-auto h-12 w-12 text-rose-500" />
            )}
            <h2 className="mt-2 text-3xl font-black text-white">
              {hud.phase === 'victory' ? '防线守卫成功！' : '防线失守 · 任务失败'}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              出战特工：{currentOp.name} ·{' '}
              {hud.phase === 'victory' ? '已击退全部 5 波机娘军团' : `倒在第 ${hud.wave} / ${hud.totalWaves} 波`}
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
                className="flex-1 gap-2 bg-gradient-to-r from-pink-500 to-cyan-500 font-bold text-white"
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
