import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Crosshair,
  Gauge,
  Settings,
  Sparkles,
  Swords,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { GAME_REGISTRY } from '../registry';
import { useLLMStore } from '../store/useLLMStore';

function getGameTheme(id: string) {
  if (id === 'neon-racing') {
    return {
      icon: Gauge,
      badge: '3D 赛车新作',
      gradient: 'from-cyan-500/20 via-slate-900/90 to-pink-500/20',
      border: 'border-cyan-400/40 hover:border-cyan-300',
      accentText: 'text-cyan-300',
      buttonClass: 'bg-gradient-to-r from-cyan-500 to-pink-500 text-white hover:from-cyan-400 hover:to-pink-400',
      cta: '点火发车',
    };
  }
  if (id === 'cyber-fps') {
    return {
      icon: Crosshair,
      badge: '3D 枪战新作',
      gradient: 'from-fuchsia-500/20 via-slate-900/90 to-cyan-500/20',
      border: 'border-fuchsia-400/40 hover:border-fuchsia-300',
      accentText: 'text-fuchsia-300',
      buttonClass: 'bg-gradient-to-r from-fuchsia-500 to-cyan-500 text-white hover:from-fuchsia-400 hover:to-cyan-400',
      cta: '进入战场',
    };
  }
  return {
    icon: Swords,
    badge: '古典仙侠长卷',
    gradient: 'from-[#24352F]/70 via-[#121923]/90 to-[#8F4646]/25',
    border: 'border-[#C5A46D]/35 hover:border-[#C5A46D]/80',
    accentText: 'text-[#C5A46D]',
    buttonClass: 'border border-[#C5A46D] bg-[#24352F] text-[#E8DFCA] hover:bg-[#2f473e]',
    cta: '踏入仙途',
  };
}

export function HubPage() {
  const navigate = useNavigate();
  const { setDialogOpen, isConfigured } = useLLMStore();
  const configured = isConfigured();

  const playableGames = GAME_REGISTRY.filter((g) => g.status === 'playable');

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      {/* 顶栏 */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0d1320]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-[0.16em] text-white">星河游坊</h1>
              <p className="text-[11px] text-cyan-300/80">3D 竞技与东方奇幻游戏阁</p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="gap-2 border-white/15 bg-slate-900/80 text-slate-200 hover:border-cyan-400/60 hover:bg-slate-800"
            onClick={() => {
              sfx.click();
              setDialogOpen(true);
            }}
          >
            <Settings className="h-4 w-4 text-cyan-300" />
            <span>灵犀设置</span>
            <span
              className={`h-2 w-2 rounded-full ${configured ? 'bg-emerald-400' : 'bg-slate-500'}`}
              title={configured ? 'AI 模型已连接' : '未配置模型（所有游戏均可离线畅玩）'}
            />
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* 头部标题 */}
        <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              Three.js 实时 3D 引擎 · 零外部模型离线即玩
            </div>
            <h2 className="mt-3 text-3xl font-black tracking-wide text-white sm:text-4xl">
              选择你的下一场冒险
            </h2>
          </div>
          <p className="max-w-md text-xs leading-6 text-slate-400">
            涵盖 3D 霓虹赛车、3D 第一人称战术枪战与古典仙侠长卷，点击即可秒进游玩。
          </p>
        </section>

        {/* 全部可玩游戏卡片 */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {playableGames.map((game, idx) => {
            const theme = getGameTheme(game.id);
            const Icon = theme.icon;
            const isFullWidth = idx === 2;
            return (
              <div
                key={game.id}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border bg-gradient-to-br p-6 shadow-2xl transition ${theme.gradient} ${theme.border} ${
                  isFullWidth ? 'lg:col-span-2' : ''
                }`}
              >
                {game.coverImage && (
                  <>
                    <img
                      src={game.coverImage}
                      alt={game.title}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 transition duration-500 group-hover:scale-105 group-hover:opacity-35"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090d16]/95 via-[#090d16]/80 to-transparent" />
                  </>
                )}

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/70 px-3 py-1 text-[11px] font-semibold text-white">
                      <Icon className={`h-3.5 w-3.5 ${theme.accentText}`} />
                      {theme.badge}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      {game.estimatedTime}
                    </span>
                  </div>

                  <h3 className="mt-4 text-2xl font-black tracking-wide text-white sm:text-3xl">
                    {game.title}
                  </h3>
                  <p className={`mt-1 text-xs font-medium ${theme.accentText}`}>{game.subtitle}</p>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                    {game.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {game.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/10 bg-slate-950/60 px-2.5 py-0.5 text-[11px] text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="relative z-10 mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-xs text-slate-400">
                    {game.requiresAI ? '支持离线畅玩与 AI 自由对话' : '纯本地 60fps 实时 3D 渲染'}
                  </span>
                  <Button
                    size="default"
                    className={`gap-2 px-5 font-bold ${theme.buttonClass}`}
                    onClick={() => {
                      sfx.pageTurn();
                      navigate(game.routePath);
                    }}
                  >
                    <span>{theme.cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
