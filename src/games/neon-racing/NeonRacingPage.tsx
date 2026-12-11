import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Flame,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NeonRacingEngine, type RacingHudState } from './racingEngine';
import { VEHICLE_BY_ID, VEHICLES } from './vehicles';

const INITIAL_HUD: RacingHudState = {
  phase: 'ready',
  vehicleId: 'supercar',
  speedKmh: 0,
  nitro: 65,
  isBoosting: false,
  lap: 1,
  totalLaps: 3,
  rank: 6,
  totalRacers: 6,
  elapsedSec: 0,
  lapProgress: 0,
  combo: 0,
  calloutText: '',
  calloutTime: 0,
  bestSpeedKmh: 0,
  nearMissCount: 0,
};

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const ms = Math.floor((sec % 1) * 100);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
}

export default function NeonRacingPage() {
  const navigate = useNavigate();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<NeonRacingEngine | null>(null);
  const [hud, setHud] = useState<RacingHudState>(INITIAL_HUD);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const engine = new NeonRacingEngine(el, setHud);
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const selectedVehicle = VEHICLE_BY_ID[hud.vehicleId];

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#060814] text-slate-100 select-none">
      {/* Three.js 3D 渲染画布 */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* 氮气冲刺全屏蓝色边缘光效 */}
      {hud.isBoosting && (
        <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_110px_rgba(0,240,255,0.45)] transition-opacity" />
      )}

      {/* 顶部栏 */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-4 sm:p-5">
        <div className="pointer-events-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-cyan-400/35 bg-slate-950/75 text-slate-100 backdrop-blur hover:border-cyan-300 hover:bg-slate-900"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="h-4 w-4 text-cyan-300" />
            返回大厅
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="border-cyan-400/35 bg-slate-950/75 text-slate-100 backdrop-blur hover:border-cyan-300 hover:bg-slate-900"
            onClick={() => engineRef.current && setMuted(engineRef.current.toggleMute())}
            title={muted ? '开启音效' : '静音'}
          >
            {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-cyan-300" />}
          </Button>
          {hud.phase === 'racing' && (
            <Button
              variant="outline"
              size="icon"
              className="border-cyan-400/35 bg-slate-950/75 text-slate-100 backdrop-blur hover:border-cyan-300 hover:bg-slate-900"
              onClick={() => engineRef.current?.togglePause()}
              title="暂停 (ESC)"
            >
              <Pause className="h-4 w-4 text-cyan-300" />
            </Button>
          )}
        </div>

        {hud.phase !== 'ready' && (
          <div className="flex items-center gap-3 rounded-2xl border border-cyan-400/30 bg-slate-950/75 px-4 py-2 backdrop-blur-md">
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-widest text-cyan-300/80">名次</div>
              <div className="font-mono text-2xl font-black text-white">
                <span className="text-cyan-300">{hud.rank}</span>
                <span className="text-xs text-slate-400">/{hud.totalRacers}</span>
              </div>
            </div>
            <div className="h-8 w-px bg-cyan-400/20" />
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-widest text-pink-300/80">圈数</div>
              <div className="font-mono text-2xl font-black text-white">
                {hud.lap}
                <span className="text-xs text-slate-400">/{hud.totalLaps}</span>
              </div>
            </div>
            <div className="h-8 w-px bg-cyan-400/20" />
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-widest text-slate-400">用时</div>
              <div className="font-mono text-lg font-bold text-slate-100">
                {formatTime(hud.elapsedSec)}
              </div>
            </div>
          </div>
        )}
      </header>

      {hud.calloutText && hud.phase === 'racing' && (
        <div className="pointer-events-none absolute inset-x-0 top-24 z-20 flex justify-center">
          <div className="rounded-full border border-cyan-300/50 bg-slate-950/80 px-5 py-1.5 text-sm font-bold tracking-wider text-cyan-200 shadow-[0_0_24px_rgba(0,240,255,0.35)] backdrop-blur">
            {hud.calloutText}
          </div>
        </div>
      )}

      {hud.phase === 'racing' && (
        <div className="pointer-events-none absolute right-5 bottom-5 z-20 flex flex-col items-end gap-2">
          <div className="w-56 rounded-2xl border border-cyan-400/35 bg-slate-950/80 p-4 backdrop-blur-md">
            <div className="flex items-baseline justify-between">
              <div className="flex items-center gap-1.5 text-xs text-cyan-300">
                <Gauge className="h-4 w-4" />
                <span>{selectedVehicle.name}</span>
              </div>
              <div className="font-mono text-4xl font-black tracking-tight text-white">
                {hud.speedKmh}
                <span className="ml-1 text-xs font-normal text-slate-400">km/h</span>
              </div>
            </div>

            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1 font-semibold text-pink-300">
                  <Flame className="h-3.5 w-3.5" />
                  氮气 NITRO
                </span>
                <span className="font-mono text-cyan-200">{hud.nitro}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-all duration-75 ${
                    hud.isBoosting
                      ? 'bg-gradient-to-r from-cyan-300 via-white to-pink-400'
                      : 'bg-gradient-to-r from-cyan-500 to-pink-500'
                  }`}
                  style={{ width: `${hud.nitro}%` }}
                />
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-400">
              <span>本圈进度 {Math.round(hud.lapProgress * 100)}%</span>
              {hud.combo > 0 && (
                <span className="font-bold text-amber-300">擦车连击 ×{hud.combo}</span>
              )}
            </div>
          </div>
        </div>
      )}

      {hud.phase === 'racing' && (
        <>
          <div className="pointer-events-none absolute bottom-5 left-5 z-20 hidden rounded-xl border border-white/10 bg-slate-950/65 px-3.5 py-2 text-[11px] text-slate-300 backdrop-blur sm:block">
            <span className="font-bold text-cyan-300">W/S</span> 加减速 ·{' '}
            <span className="font-bold text-cyan-300">A/D</span> 转向 ·{' '}
            <span className="font-bold text-pink-300">Space/Shift</span> 氮气喷射 ·{' '}
            <span className="font-bold text-slate-200">ESC</span> 暂停
          </div>

          <div className="absolute inset-x-4 bottom-4 z-20 flex items-end justify-between sm:hidden">
            <div className="flex gap-2">
              <button
                className="h-14 w-14 rounded-xl border border-cyan-400/40 bg-slate-950/75 text-lg font-bold text-cyan-200 active:bg-cyan-500/40"
                onTouchStart={() => engineRef.current?.setTouchControl('left', true)}
                onTouchEnd={() => engineRef.current?.setTouchControl('left', false)}
              >
                ◀
              </button>
              <button
                className="h-14 w-14 rounded-xl border border-cyan-400/40 bg-slate-950/75 text-lg font-bold text-cyan-200 active:bg-cyan-500/40"
                onTouchStart={() => engineRef.current?.setTouchControl('right', true)}
                onTouchEnd={() => engineRef.current?.setTouchControl('right', false)}
              >
                ▶
              </button>
            </div>
            <div className="flex gap-2">
              <button
                className="h-14 w-16 rounded-xl border border-pink-400/50 bg-pink-950/75 text-xs font-bold text-pink-200 active:bg-pink-500/40"
                onTouchStart={() => engineRef.current?.setTouchControl('boost', true)}
                onTouchEnd={() => engineRef.current?.setTouchControl('boost', false)}
              >
                氮气
              </button>
              <button
                className="h-14 w-16 rounded-xl border border-cyan-400/50 bg-cyan-950/75 text-xs font-bold text-cyan-200 active:bg-cyan-500/40"
                onTouchStart={() => engineRef.current?.setTouchControl('accel', true)}
                onTouchEnd={() => engineRef.current?.setTouchControl('accel', false)}
              >
                油门
              </button>
            </div>
          </div>
        </>
      )}

      {/* 3D 车库选车 + 发车界面（保留上方视野观看 3D 旋转车辆） */}
      {hud.phase === 'ready' && (
        <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-4 sm:p-6">
          <div className="mt-12 text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-pink-400/40 bg-slate-950/80 px-3 py-1 text-xs font-semibold text-pink-300 backdrop-blur">
              <Zap className="h-3.5 w-3.5" />
              Three.js 3D 曲面建模 · 5 款座驾任选
            </div>
            <h1 className="mt-2 bg-gradient-to-r from-cyan-300 via-white to-pink-400 bg-clip-text text-3xl font-black tracking-wider text-transparent sm:text-4xl">
              极速霓虹：暗夜狂飙
            </h1>
          </div>

          <div className="pointer-events-auto mx-auto w-full max-w-4xl rounded-3xl border border-cyan-400/35 bg-slate-950/85 p-4 backdrop-blur-md sm:p-5">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {VEHICLES.map((v) => {
                const active = v.id === hud.vehicleId;
                return (
                  <button
                    key={v.id}
                    onClick={() => engineRef.current?.setVehicle(v.id)}
                    className={`rounded-2xl border p-2.5 text-left transition ${
                      active
                        ? 'border-cyan-300 bg-cyan-500/20 shadow-[0_0_20px_rgba(0,240,255,0.25)]'
                        : 'border-white/10 bg-slate-900/75 hover:border-white/30'
                    }`}
                  >
                    <div className="text-[10px] text-cyan-300">{v.category}</div>
                    <div className="mt-0.5 text-xs font-bold text-white">{v.name}</div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-4 sm:flex-row">
              <div className="w-full flex-1">
                <div className="text-xs text-slate-300">{selectedVehicle.desc}</div>
                <div className="mt-2.5 grid grid-cols-3 gap-3 text-[11px]">
                  <div>
                    <div className="flex justify-between text-slate-400">
                      <span>极速</span>
                      <span className="font-mono text-cyan-300">{selectedVehicle.stats.speed}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-slate-800">
                      <div className="h-full rounded-full bg-cyan-400" style={{ width: `${selectedVehicle.stats.speed}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-400">
                      <span>加速</span>
                      <span className="font-mono text-pink-300">{selectedVehicle.stats.accel}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-slate-800">
                      <div className="h-full rounded-full bg-pink-400" style={{ width: `${selectedVehicle.stats.accel}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-400">
                      <span>操控</span>
                      <span className="font-mono text-amber-300">{selectedVehicle.stats.handling}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-slate-800">
                      <div className="h-full rounded-full bg-amber-400" style={{ width: `${selectedVehicle.stats.handling}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full shrink-0 gap-2 bg-gradient-to-r from-cyan-500 to-pink-500 px-7 text-base font-bold text-white shadow-[0_0_30px_rgba(0,240,255,0.35)] hover:from-cyan-400 hover:to-pink-400 sm:w-auto"
                onClick={() => engineRef.current?.startRace()}
              >
                <Play className="h-5 w-5" />
                驾驶 {selectedVehicle.name} 发车
              </Button>
            </div>
          </div>
        </div>
      )}

      {hud.phase === 'paused' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-cyan-400/35 bg-slate-950/95 p-6 text-center">
            <h2 className="text-2xl font-bold text-white">比赛暂停</h2>
            <p className="mt-1 text-xs text-slate-400">按 ESC 或点击下方继续飙车</p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Button
                className="gap-2 bg-cyan-500 font-bold text-slate-950 hover:bg-cyan-400"
                onClick={() => engineRef.current?.togglePause()}
              >
                <Play className="h-4 w-4" />
                继续比赛
              </Button>
              <Button
                variant="outline"
                className="gap-2 border-white/20 bg-slate-900 text-slate-100 hover:bg-slate-800"
                onClick={() => engineRef.current?.startRace()}
              >
                <RotateCcw className="h-4 w-4" />
                重新发车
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

      {hud.phase === 'finished' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border border-cyan-400/45 bg-slate-950/95 p-7 text-center shadow-[0_0_70px_rgba(0,240,255,0.28)]">
            <Trophy className="mx-auto h-12 w-12 text-amber-400" />
            <h2 className="mt-2 text-3xl font-black text-white">
              {hud.rank === 1 ? '霓虹车神 · 夺冠！' : `冲线完赛 · 第 ${hud.rank} 名`}
            </h2>
            <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-slate-900/75 p-4">
              <div>
                <div className="text-[11px] text-slate-400">总用时</div>
                <div className="mt-1 font-mono text-lg font-bold text-cyan-300">
                  {formatTime(hud.elapsedSec)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">最高时速</div>
                <div className="mt-1 font-mono text-lg font-bold text-pink-300">
                  {hud.bestSpeedKmh} km/h
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">极限擦车</div>
                <div className="mt-1 font-mono text-lg font-bold text-amber-300">
                  {hud.nearMissCount} 次
                </div>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <Button
                className="flex-1 gap-2 bg-gradient-to-r from-cyan-500 to-pink-500 font-bold text-white"
                onClick={() => engineRef.current?.startRace()}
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
