import { useEffect, useState } from 'react';
import { ArrowLeft, Cpu, FolderOpen, RotateCcw, Sparkles, Swords } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { sfx } from '@/core/sfx';
import { useLLMStore } from '@/platform/store/useLLMStore';
import { DESTINY_PERKS, loadNgPlusMeta, type NgPlusMetaState } from '../data/expansions';
import { ORIGINS, SPIRIT_ROOTS } from '../data/world';
import { useXiuxianStore } from '../store/useXiuxianStore';
import type { OriginId, SpiritRootId } from '../types';

export function CharacterSetupModal() {
  const navigate = useNavigate();
  const { initGame, saveSlots, refreshSlots, loadFromSlot } = useXiuxianStore();
  const { setDialogOpen, isConfigured } = useLLMStore();

  const [name, setName] = useState('林清玄');
  const [origin, setOrigin] = useState<OriginId>('clan_branch');
  const [spiritRoot, setSpiritRoot] = useState<SpiritRootId>('chaos');
  const [carriedPerkId, setCarriedPerkId] = useState<string>('');
  const [ngMeta, setNgMeta] = useState<NgPlusMetaState>({
    reincarnationCount: 0,
    unlockedEndingIds: [],
    unlockedSkins: [],
    unlockedPets: [],
  });
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    refreshSlots();
    const meta = loadNgPlusMeta();
    setNgMeta(meta);
    if (meta.carriedPerkId) setCarriedPerkId(meta.carriedPerkId);
  }, [refreshSlots]);

  const handleStart = async () => {
    setStarting(true);
    await initGame(name, origin, spiritRoot, carriedPerkId || undefined);
    setStarting(false);
  };

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 bg-black/40 text-amber-100 hover:bg-black/60"
            onClick={() => {
              sfx.click();
              navigate('/');
            }}
          >
            <ArrowLeft className="h-4 w-4" />
            返回星河游坊
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 border-amber-400/35 bg-black/50 text-amber-100"
            onClick={() => {
              sfx.click();
              setDialogOpen(true);
            }}
          >
            <Cpu className="h-4 w-4 text-amber-300" />
            {isConfigured() ? 'AI 模型已就绪（可自由飙戏）' : '不配 AI 也能爽玩 · 点此可选配大模型'}
          </Button>
        </div>

        <div className="space-y-2 text-center">
          <Badge variant="default" className="px-3.5 py-1">
            现代社畜魂穿修仙界 · 爆笑轻喜剧影游 RPG
          </Badge>
          <h1 className="font-serif-cn text-4xl font-bold tracking-widest text-amber-200 drop-shadow-[0_4px_20px_rgba(251,191,36,0.4)] sm:text-5xl">
            问道红尘
          </h1>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-200/90">
            昨晚刚熬夜改完 PPT，一睁眼竟魂穿太素观星阁外门菜鸟！五大实景宗门地图、12 步爆笑主线任务强引导、5 位真人动态换装红颜、编队自动/手动阴阳师式斗法——用现代脑洞整顿修仙界，顺便抱得红颜归！
          </p>
        </div>

        {saveSlots.length > 0 && (
          <Card className="border-amber-400/40 bg-[#0b101e]/85 backdrop-blur-md">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between gap-2 font-serif-cn text-base text-amber-200">
                <span className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4" />
                  继续穿越仙途 · 历史多版本存档（共 {saveSlots.length} 份）
                </span>
                <span className="text-[11px] font-normal text-emerald-300">
                  开新周目会自动保留旧档，不会覆盖丢失
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="grid max-h-[260px] grid-cols-1 gap-2.5 overflow-y-auto sm:grid-cols-2">
              {saveSlots.map((slot) => {
                const badgeLabel =
                  slot.slotId === 'autosave'
                    ? '最新自动档'
                    : slot.slotId.startsWith('ver_') || slot.slotId === 'autosave_backup'
                      ? '历史版本'
                      : slot.slotId.replace('slot_', '手动槽位 ');
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => loadFromSlot(slot.slotId)}
                    className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-white/5 px-3.5 py-2.5 text-left transition-all hover:border-amber-300 hover:bg-amber-500/15 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-amber-50">{slot.title}</p>
                      <p className="truncate text-xs text-slate-300/80">{slot.summary}</p>
                      <p className="mt-0.5 text-[10px] text-slate-400">
                        {new Date(slot.updatedAt).toLocaleString()}
                      </p>
                    </div>
                    <Badge variant={slot.slotId === 'autosave' ? 'jade' : 'secondary'} className="shrink-0">
                      {badgeLabel}
                    </Badge>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        )}

        <Card className="border-amber-400/35 bg-[#0b101e]/88 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-serif-cn text-xl text-amber-100">
              <Sparkles className="h-5 w-5 text-amber-300" />
              填写穿越登记表 · 开启爆笑修仙
            </CardTitle>
            <CardDescription className="text-slate-300/80">
              穿越前职业决定你的开局外挂与专属嘴炮加成，选完立刻空降太素星台！
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-medium text-amber-200/85">你的穿越道号 / 名字</label>
              <Input
                value={name}
                maxLength={12}
                onChange={(e) => setName(e.target.value)}
                placeholder="输入你的修仙名号"
                className="max-w-xs border-amber-400/30 bg-black/50 font-serif-cn text-base text-amber-50"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-amber-200/85">穿越前职业（开局外挂）</label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(Object.keys(ORIGINS) as OriginId[]).map((key) => {
                  const o = ORIGINS[key];
                  const active = origin === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setOrigin(key);
                      }}
                      className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-amber-300 bg-amber-500/20 shadow-[0_0_20px_rgba(251,191,36,0.2)]'
                          : 'border-white/15 bg-white/5 hover:border-amber-400/50'
                      }`}
                    >
                      <p className="font-serif-cn text-base font-bold text-amber-100">{o.name}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">{o.desc}</p>
                      <p className="mt-2 text-[11px] font-medium text-amber-300">{o.bonusText}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-amber-200/85">觉醒灵根禀赋</label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(Object.keys(SPIRIT_ROOTS) as SpiritRootId[]).map((key) => {
                  const r = SPIRIT_ROOTS[key];
                  const active = spiritRoot === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setSpiritRoot(key);
                      }}
                      className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-amber-300 bg-amber-500/20 shadow-[0_0_18px_rgba(251,191,36,0.2)]'
                          : 'border-white/15 bg-white/5 hover:border-amber-400/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif-cn text-sm font-bold text-amber-100">{r.name}</span>
                        <span className="text-[11px] text-emerald-300">出手速度 +{r.speedBonus}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">{r.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {(ngMeta.reincarnationCount > 0 || ngMeta.unlockedEndingIds.length > 0) && (
              <div className="space-y-2 rounded-xl border border-purple-400/40 bg-purple-950/25 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-serif-cn text-sm font-bold text-purple-200">
                    <RotateCcw className="h-4 w-4 text-purple-300" />
                    多周目轮回 · 第 {ngMeta.reincarnationCount + 1} 世（已解锁 {ngMeta.unlockedEndingIds.length} 结局）
                  </span>
                  <span className="text-[11px] text-purple-300">可继承 1 枚先天本命词条开局</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCarriedPerkId('')}
                    className={`rounded-lg border px-2.5 py-1 text-xs cursor-pointer ${
                      !carriedPerkId
                        ? 'border-purple-300 bg-purple-500/30 font-bold text-white'
                        : 'border-white/15 bg-black/40 text-slate-300'
                    }`}
                  >
                    不继承
                  </button>
                  {DESTINY_PERKS.slice(0, 6).map((perk) => (
                    <button
                      key={perk.id}
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setCarriedPerkId(perk.id);
                      }}
                      title={perk.desc}
                      className={`rounded-lg border px-2.5 py-1 text-xs cursor-pointer ${
                        carriedPerkId === perk.id
                          ? 'border-amber-300 bg-amber-500/25 font-bold text-amber-100'
                          : 'border-white/15 bg-black/40 text-slate-300 hover:border-purple-400/40'
                      }`}
                    >
                      {perk.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button
                size="lg"
                disabled={starting}
                onClick={handleStart}
                className="gap-2 bg-gradient-to-r from-amber-500 to-amber-300 px-8 font-serif-cn text-base font-bold text-slate-950 shadow-[0_0_25px_rgba(251,191,36,0.35)] hover:from-amber-400 hover:to-amber-200"
              >
                <Swords className="h-4 w-4" />
                {starting ? '正在魂穿太素星台...' : '闭眼穿越 · 开启修仙！'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
