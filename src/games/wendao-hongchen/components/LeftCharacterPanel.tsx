import { useState } from 'react';
import { Backpack, BookMarked, Gift, HeartHandshake, Sparkles, Users } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { CHARACTER_DEFS, NPC_IDS, ROMANCE_IDS } from '../data/characters';
import { ITEM_CATALOG } from '../data/items';
import { getRelationStageLabel } from '../data/world';
import { useXiuxianStore } from '../store/useXiuxianStore';
import type { CharacterId, ItemDef } from '../types';
import { CharacterPortrait } from './CharacterPortrait';

interface Props {
  activeTab?: 'people' | 'bag' | 'facts';
  onTabChange?: (tab: 'people' | 'bag' | 'facts') => void;
  onOpenChat?: () => void;
}

const CATEGORY_LABEL: Record<ItemDef['category'], string> = {
  pill: '灵丹',
  herb: '灵草',
  manual: '典籍',
  treasure: '奇珍',
  token: '信物',
};

export function LeftCharacterPanel({ activeTab, onTabChange, onOpenChat }: Props) {
  const save = useXiuxianStore((s) => s.save);
  const selectedChatChar = useXiuxianStore((s) => s.selectedChatChar);
  const setSelectedChatChar = useXiuxianStore((s) => s.setSelectedChatChar);
  const useInventoryItem = useXiuxianStore((s) => s.useInventoryItem);
  const sendCharacterChat = useXiuxianStore((s) => s.sendCharacterChat);
  const chatLoading = useXiuxianStore((s) => s.chatLoading);
  const [preferExpr, setPreferExpr] = useState(false);
  const [innerTab, setInnerTab] = useState<'people' | 'bag' | 'facts'>('people');
  const currentTab = activeTab ?? innerTab;
  const handleTabChange = (val: string) => {
    const next = val as 'people' | 'bag' | 'facts';
    setInnerTab(next);
    onTabChange?.(next);
  };

  if (!save) return null;

  const activeDef = CHARACTER_DEFS[selectedChatChar];
  const activeRt = save.characters[selectedChatChar];
  const activeStage = getRelationStageLabel(activeRt.relation, activeDef.isRomance, activeRt.daoCompanion);

  const renderCharacterRow = (cid: CharacterId) => {
    const def = CHARACTER_DEFS[cid];
    const rt = save.characters[cid];
    const stage = getRelationStageLabel(rt.relation, def.isRomance, rt.daoCompanion);
    const isSelected = cid === selectedChatChar;
    const isNegative = rt.relation < 0;
    const barWidth = Math.min(100, Math.abs(rt.relation));

    return (
      <button
        key={cid}
        type="button"
        onClick={() => setSelectedChatChar(cid)}
        className={`w-full rounded-lg border p-2.5 text-left transition-all cursor-pointer ${
          isSelected
            ? 'border-primary bg-primary/12 shadow-sm'
            : 'border-border/70 bg-secondary/25 hover:border-primary/40'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
              style={{ backgroundColor: `${def.themeColor}28`, color: def.themeColor }}
            >
              {def.name.slice(0, 1)}
            </span>
            <div className="truncate">
              <p className="truncate text-xs font-semibold text-foreground">{def.name}</p>
              <p className="truncate text-[10px] text-muted-foreground">{def.title}</p>
            </div>
          </div>
          <Badge
            variant={
              stage.tone === 'enemy'
                ? 'destructive'
                : stage.tone === 'bond'
                  ? 'default'
                  : stage.tone === 'warm'
                    ? 'jade'
                    : 'secondary'
            }
            className="shrink-0 text-[10px]"
          >
            {stage.label} ({rt.relation})
          </Badge>
        </div>

        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/40">
          <div
            className={`h-full rounded-full transition-all ${
              isNegative ? 'bg-red-500' : def.isRomance ? 'bg-rose-400' : 'bg-emerald-400'
            }`}
            style={{ width: `${Math.max(4, barWidth)}%` }}
          />
        </div>
      </button>
    );
  };

  return (
    <aside className="flex h-full flex-col rounded-xl border border-border/80 bg-card/85 p-3">
      {/* 顶部聚焦立绘 */}
      <div className="relative">
        <CharacterPortrait
          character={activeDef}
          mood={activeRt.mood}
          preferExpression={preferExpr}
          className="h-56 w-full"
        />
        {activeDef.exprSheetUrl && (
          <button
            type="button"
            onClick={() => {
              sfx.click();
              setPreferExpr((v) => !v);
            }}
            className="absolute right-2 top-2 rounded-full border border-white/20 bg-black/60 px-2.5 py-0.5 text-[10px] text-amber-200 backdrop-blur-sm hover:bg-black/80 cursor-pointer"
          >
            {preferExpr ? '切全身立绘' : '切表情近景'}
          </button>
        )}
      </div>

      <div className="mt-2 rounded-lg border border-border/60 bg-secondary/30 p-2.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-medium text-primary">{activeStage.label}</span>
          <span className="text-[11px] text-muted-foreground">{activeDef.sect}</span>
        </div>
        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
          印象：{activeRt.impressionSummary}
        </p>
      </div>

      <Tabs value={currentTab} onValueChange={handleTabChange} className="mt-3 flex min-h-0 flex-1 flex-col">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="people" className="gap-1">
            <Users className="h-3.5 w-3.5" />
            人物志
          </TabsTrigger>
          <TabsTrigger value="bag" className="gap-1">
            <Backpack className="h-3.5 w-3.5" />
            纳戒 ({save.inventory.reduce((sum, i) => sum + i.count, 0)})
          </TabsTrigger>
          <TabsTrigger value="facts" className="gap-1">
            <BookMarked className="h-3.5 w-3.5" />
            因果
          </TabsTrigger>
        </TabsList>

        <TabsContent value="people" className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          <div className="space-y-1.5">
            <p className="flex items-center gap-1 text-[11px] font-medium text-rose-300">
              <HeartHandshake className="h-3.5 w-3.5" />
              红尘红颜（80 好感可结道契）
            </p>
            {ROMANCE_IDS.map(renderCharacterRow)}
          </div>
          <div className="space-y-1.5">
            <p className="flex items-center gap-1 text-[11px] font-medium text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              宗门与江湖人物（可交友 / 可结仇）
            </p>
            {NPC_IDS.map(renderCharacterRow)}
          </div>
        </TabsContent>

        <TabsContent value="bag" className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
          <div className="flex items-center justify-between rounded-lg border border-amber-400/25 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-200">
            <span>随身纳戒 · 共 {save.inventory.reduce((sum, i) => sum + i.count, 0)} 件灵物</span>
            <span className="text-[10px] text-amber-300/80">当前赠礼对象：{activeDef.name}</span>
          </div>
          {save.inventory.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              纳戒空空如也，可去大地图【云游寻奇】、坊市采购或在传音玉简向好友讨要灵物。
            </p>
          ) : (
            save.inventory.map((slot) => {
              const item = ITEM_CATALOG[slot.itemId];
              if (!item) return null;
              const isFav = activeDef.favoriteItems.includes(item.id);
              return (
                <div
                  key={slot.itemId}
                  className="rounded-lg border border-border/70 bg-secondary/25 p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate font-medium text-foreground">
                        {item.name} <span className="text-primary">×{slot.count}</span>
                      </span>
                      <Badge variant="secondary" className="px-1.5 py-0 text-[9px]">
                        {CATEGORY_LABEL[item.category]}
                      </Badge>
                      {isFav && (
                        <Badge className="bg-rose-500/20 px-1.5 py-0 text-[9px] text-rose-200">
                          {activeDef.name}最爱
                        </Badge>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {item.usable && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-6 px-2 text-[11px]"
                          onClick={() => useInventoryItem(item.id)}
                        >
                          服用
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={chatLoading}
                        className="h-6 gap-1 border-amber-400/40 bg-amber-500/10 px-2 text-[11px] text-amber-200 hover:bg-amber-500/20"
                        onClick={() => {
                          void sendCharacterChat('', item.id);
                          onOpenChat?.();
                        }}
                      >
                        <Gift className="h-3 w-3" />
                        赠予
                      </Button>
                    </div>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">{item.desc}</p>
                </div>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="facts" className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
          <p className="text-[11px] text-muted-foreground">
            硬事实账本（AI 剧情与传音均严格遵循，绝不吃书）：
          </p>
          <ul className="space-y-1.5">
            {save.factLedger.map((fact, idx) => (
              <li
                key={idx}
                className="rounded-md border border-border/60 bg-secondary/25 px-2.5 py-1.5 text-[11px] leading-relaxed text-foreground/90"
              >
                {idx + 1}. {fact}
              </li>
            ))}
          </ul>
          {save.branchTags.length > 0 && (
            <div className="pt-1">
              <p className="mb-1 text-[11px] text-muted-foreground">已触发动态走向标签：</p>
              <div className="flex flex-wrap gap-1">
                {save.branchTags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-[10px]">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </aside>
  );
}
