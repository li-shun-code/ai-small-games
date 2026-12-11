import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Flame,
  Heart,
  Settings,
  Sparkles,
  Swords,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { GAME_REGISTRY } from '../registry';
import { useLLMStore } from '../store/useLLMStore';

const FEATURE_PILLARS = [
  {
    icon: BookOpen,
    title: '三幕谍战大案',
    desc: '药圃失方、云崖灭口、星台摊牌，夜半择策必留物证破绽，步步紧逼。',
  },
  {
    icon: Heart,
    title: '二十一人全员入局',
    desc: '正道六女、中立四女、魔道五女与六位宗门长老皆有暗线与筹码可交易。',
  },
  {
    icon: Flame,
    title: '白昼三步反侦察',
    desc: '每案仅三点行动力：毁灭痕迹、借刀嫁祸、买不在场证明，或暗中反水。',
  },
  {
    icon: Swords,
    title: '五轮当面审讯博弈',
    desc: '直面主审官盘问，呈递证物、甩锅替罪羊或自由辩驳，怀疑值与说服度一念定局。',
  },
];

export function HubPage() {
  const navigate = useNavigate();
  const { setDialogOpen, isConfigured } = useLLMStore();
  const configured = isConfigured();

  const flagship = GAME_REGISTRY.find((g) => g.status === 'playable') ?? GAME_REGISTRY[0];
  const otherPlayableGames = GAME_REGISTRY.filter(
    (g) => g.status === 'playable' && g.id !== flagship.id,
  );
  const upcomingGames = GAME_REGISTRY.filter((g) => g.status !== 'playable');

  return (
    <div className="min-h-screen bg-[#0c111a] text-[#E8DFCA]">
      {/* 极简古典顶栏：游戏设置收敛至右上角 */}
      <header className="sticky top-0 z-30 border-b border-[#C5A46D]/20 bg-[#121923]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C5A46D]/45 bg-[#24352F] text-[#C5A46D]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif-cn text-lg font-bold tracking-[0.2em] text-[#E8DFCA]">
                星河游坊
              </h1>
              <p className="text-[11px] text-[#C5A46D]/80">东方奇幻互动影游阁</p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="gap-2 border-[#C5A46D]/35 bg-[#121923] text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
            onClick={() => {
              sfx.click();
              setDialogOpen(true);
            }}
          >
            <Settings className="h-4 w-4 text-[#C5A46D]" />
            <span>灵犀设置</span>
            <span
              className={`h-2 w-2 rounded-full ${configured ? 'bg-[#C5A46D]' : 'bg-[#E8DFCA]/35'}`}
              title={configured ? '灵犀模型已连接' : '未配置模型（可离线畅玩）'}
            />
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* 主视觉宣传海报：《问道红尘》全宽沉浸呈现 */}
        <section className="relative overflow-hidden rounded-3xl border border-[#C5A46D]/40 bg-[#121923] shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
          <div className="relative min-h-[420px] w-full sm:min-h-[480px]">
            {flagship.coverImage && (
              <img
                src={flagship.coverImage}
                alt={flagship.title}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
                className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0c111a]/96 via-[#121923]/78 to-[#121923]/25" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c111a] via-transparent to-transparent" />

            <div className="relative z-10 flex min-h-[420px] flex-col justify-end p-6 sm:min-h-[480px] sm:p-10 lg:max-w-2xl">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded border border-[#C5A46D]/60 bg-[#8F4646]/85 px-2.5 py-0.5 font-serif-cn text-[11px] font-bold tracking-widest text-[#E8DFCA]">
                  主打新作 · 现已开卷
                </span>
                <span className="flex items-center gap-1 rounded border border-[#C5A46D]/30 bg-[#121923]/80 px-2.5 py-0.5 text-[11px] text-[#C5A46D]">
                  <Clock className="h-3 w-3" />
                  {flagship.estimatedTime}
                </span>
              </div>

              <h2 className="font-serif-cn text-4xl font-bold tracking-[0.18em] text-[#E8DFCA] sm:text-5xl">
                {flagship.title}
              </h2>
              <p className="mt-2 font-serif-cn text-sm tracking-wider text-[#C5A46D] sm:text-base">
                {flagship.subtitle}
              </p>
              <p className="mt-4 text-sm leading-7 text-[#E8DFCA]/85 sm:text-[15px]">
                {flagship.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {flagship.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#C5A46D]/35 bg-[#121923]/75 px-3 py-0.5 text-xs text-[#E8DFCA]/90"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  size="lg"
                  className="gap-2 border border-[#C5A46D] bg-[#24352F] px-7 font-serif-cn text-base font-bold tracking-wider text-[#E8DFCA] shadow-[0_0_28px_rgba(197,164,109,0.28)] hover:bg-[#2f473e]"
                  onClick={() => {
                    sfx.pageTurn();
                    navigate(flagship.routePath);
                  }}
                >
                  <Swords className="h-4 w-4 text-[#C5A46D]" />
                  潜入太素观星阁
                  <ArrowRight className="h-4 w-4 text-[#C5A46D]" />
                </Button>
                <span className="text-xs text-[#E8DFCA]/60">
                  离线即可畅玩全篇谍案，连接灵犀后可自由辩驳审讯
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 四大玩法亮点 */}
        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#C5A46D]/25 bg-[#121923]/88 p-5 transition hover:border-[#C5A46D]/60"
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-[#C5A46D]/35 bg-[#24352F] text-[#C5A46D]">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="font-serif-cn text-base font-bold text-[#E8DFCA]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-6 text-[#E8DFCA]/70">{item.desc}</p>
              </div>
            );
          })}
        </section>

        {/* 其余已登阁可玩作品 */}
        {otherPlayableGames.length > 0 && (
          <section className="mt-10 border-t border-[#C5A46D]/15 pt-7">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif-cn text-base font-semibold tracking-wider text-[#C5A46D]">
                已登阁作品
              </h3>
              <span className="text-xs text-[#E8DFCA]/50">同世界观前作，可随时切入游玩</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {otherPlayableGames.map((game) => (
                <div
                  key={game.id}
                  className="group relative overflow-hidden rounded-2xl border border-[#C5A46D]/30 bg-[#121923]/85 p-5 transition hover:border-[#C5A46D]/70"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-serif-cn text-lg font-bold text-[#E8DFCA]">
                        {game.title}
                      </h4>
                      <p className="mt-1 text-xs text-[#C5A46D]/80">{game.subtitle}</p>
                    </div>
                    <span className="shrink-0 rounded-full border border-[#C5A46D]/40 bg-[#24352F] px-2.5 py-0.5 text-[10px] text-[#C5A46D]">
                      现已可玩
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs leading-6 text-[#E8DFCA]/70">{game.description}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="flex items-center gap-1 text-[11px] text-[#E8DFCA]/55">
                      <Clock className="h-3 w-3 text-[#C5A46D]/70" />
                      {game.estimatedTime}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 border-[#C5A46D]/45 bg-[#24352F]/70 text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
                      onClick={() => {
                        sfx.pageTurn();
                        navigate(game.routePath);
                      }}
                    >
                      <span>进入游玩</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#C5A46D]" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 即将登阁预告 */}
        {upcomingGames.length > 0 && (
          <section className="mt-10 border-t border-[#C5A46D]/15 pt-7">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif-cn text-base font-semibold tracking-wider text-[#C5A46D]">
                即将登阁
              </h3>
              <span className="text-xs text-[#E8DFCA]/50">更多东方奇幻新篇筹备中</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {upcomingGames.map((game) => (
                <div
                  key={game.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#C5A46D]/20 bg-[#121923]/65 p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-serif-cn text-lg font-bold text-[#E8DFCA]/90">
                        {game.title}
                      </h4>
                      <span className="rounded-full border border-[#C5A46D]/30 bg-[#24352F]/60 px-2.5 py-0.5 text-[10px] text-[#C5A46D]">
                        筹备中
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#C5A46D]/75">{game.subtitle}</p>
                    <p className="mt-2 text-xs leading-6 text-[#E8DFCA]/65">{game.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
