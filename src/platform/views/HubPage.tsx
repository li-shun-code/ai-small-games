import { useNavigate } from 'react-router-dom';
import { Clock, Cpu, Gamepad2, Sparkles, Swords, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { sfx } from '@/core/sfx';
import { GAME_REGISTRY } from '../registry';
import { useLLMStore } from '../store/useLLMStore';

export function HubPage() {
  const navigate = useNavigate();
  const { setDialogOpen, isConfigured, getActiveProfile } = useLLMStore();
  const configured = isConfigured();
  const activeProfile = getActiveProfile();

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_rgba(212,168,83,0.12),_transparent_55%)]">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/40 bg-primary/15 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif-cn text-lg font-bold tracking-wider text-primary">星河游坊</h1>
              <p className="text-[11px] text-muted-foreground">GitHub Pages 静态托管 · AI 互动小游戏合集</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => {
                sfx.click();
                setDialogOpen(true);
              }}
            >
              <Cpu className="h-4 w-4 text-primary" />
              <span className="hidden sm:inline">
                {configured ? `已配置：${activeProfile.name}` : '配置本地模型'}
              </span>
              <span className="sm:hidden">{configured ? '模型已就绪' : '配置模型'}</span>
              <span
                className={`h-2 w-2 rounded-full ${configured ? 'bg-emerald-400' : 'bg-amber-400'}`}
              />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <section className="mb-10 rounded-2xl border border-primary/25 bg-gradient-to-br from-card via-card to-amber-950/20 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>纯前端零后端</Badge>
                <Badge variant="jade">支持 DeepSeek / SiliconFlow / OpenRouter / 本地 Ollama</Badge>
              </div>
              <h2 className="font-serif-cn text-3xl font-bold tracking-wide text-foreground sm:text-4xl">
                在浏览器里，开启你的 AI 互动世界
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                所有小游戏均采用静态化轻量构建与路由按需加载；AI 密钥仅留存本地浏览器，未配置模型也可直接体验预设序章与回合制斗法。
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button
                size="lg"
                className="gap-2 font-medium"
                onClick={() => {
                  sfx.pageTurn();
                  navigate('/games/wendao-hongchen');
                }}
              >
                <Swords className="h-4 w-4" />
                立即游玩《问道红尘》
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => {
                  sfx.click();
                  setDialogOpen(true);
                }}
              >
                配置 AI 模型
              </Button>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-5 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-serif-cn text-xl font-semibold">
              <Gamepad2 className="h-5 w-5 text-primary" />
              游戏书架
            </h3>
            <span className="text-xs text-muted-foreground">按游戏独立拆包，随点随载</span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {GAME_REGISTRY.map((game) => (
              <Card
                key={game.id}
                className="group overflow-hidden border-border/80 transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-amber-950/20"
              >
                <div className="relative h-48 w-full overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950/80 to-amber-950/40">
                  {game.coverImage ? (
                    <img
                      src={game.coverImage}
                      alt={game.title}
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : null}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-amber-300/90">{game.subtitle}</p>
                      <h4 className="font-serif-cn text-2xl font-bold text-foreground">{game.title}</h4>
                    </div>
                    <Badge variant={game.status === 'playable' ? 'jade' : 'secondary'}>
                      {game.status === 'playable' ? '已上线' : '筹备中'}
                    </Badge>
                  </div>
                </div>

                <CardHeader className="pb-2">
                  <div className="flex flex-wrap gap-1.5">
                    {game.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-[11px]">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardHeader>

                <CardContent>
                  <CardDescription className="line-clamp-3 leading-relaxed">
                    {game.description}
                  </CardDescription>
                </CardContent>

                <CardFooter className="flex items-center justify-between border-t border-border/50 pt-4">
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5 text-primary/80" />
                    {game.estimatedTime}
                  </span>
                  {game.status === 'playable' ? (
                    <Button
                      size="sm"
                      className="gap-1.5"
                      onClick={() => {
                        sfx.pageTurn();
                        navigate(game.routePath);
                      }}
                    >
                      进入世界
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  ) : (
                    <Button size="sm" variant="secondary" disabled>
                      敬请期待
                    </Button>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
