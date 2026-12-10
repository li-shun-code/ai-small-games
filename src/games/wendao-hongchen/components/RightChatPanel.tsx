import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Gift,
  Heart,
  MapPin,
  MessageSquareHeart,
  Send,
  Sparkles,
  Square,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { sfx } from '@/core/sfx';
import { CHARACTER_DEFS, MOOD_LABELS } from '../data/characters';
import { ITEM_CATALOG } from '../data/items';
import { MAP_SCENE_BY_ID } from '../data/mainQuests';
import { getRelationStageLabel } from '../data/world';
import { useXiuxianStore } from '../store/useXiuxianStore';

export function RightChatPanel() {
  const save = useXiuxianStore((s) => s.save);
  const selectedChatChar = useXiuxianStore((s) => s.selectedChatChar);
  const chatStreamingText = useXiuxianStore((s) => s.chatStreamingText);
  const chatLoading = useXiuxianStore((s) => s.chatLoading);
  const chatError = useXiuxianStore((s) => s.chatError);
  const sendCharacterChat = useXiuxianStore((s) => s.sendCharacterChat);
  const abortChat = useXiuxianStore((s) => s.abortChat);
  const canInteractFaceToFace = useXiuxianStore((s) => s.canInteractFaceToFace);
  const enterScene = useXiuxianStore((s) => s.enterScene);
  const dualCultivate = useXiuxianStore((s) => s.dualCultivate);
  const impartToCharacter = useXiuxianStore((s) => s.impartToCharacter);

  const [input, setInput] = useState('');
  const [giftPickerOpen, setGiftPickerOpen] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const rt = save?.characters[selectedChatChar];
  const def = CHARACTER_DEFS[selectedChatChar];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [rt?.chatHistory.length, chatStreamingText, selectedChatChar]);

  if (!save || !rt || !def) return null;

  const stage = getRelationStageLabel(rt.relation, def.isRomance, rt.daoCompanion);
  const isFaceToFace = canInteractFaceToFace(selectedChatChar);
  const homeScene = MAP_SCENE_BY_ID[def.homeScene];
  const coldRemaining = Math.max(0, (rt.coldShoulderUntilTurn ?? 0) - save.meta.turnCount);
  const isBlocked = !isFaceToFace || coldRemaining > 0;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || chatLoading || isBlocked) return;
    const text = input;
    setInput('');
    sendCharacterChat(text);
  };

  const handleSendGift = (itemId: string) => {
    if (isBlocked) return;
    setGiftPickerOpen(false);
    const note = input.trim();
    setInput('');
    sendCharacterChat(note, itemId);
  };

  return (
    <aside className="flex h-full min-h-[420px] flex-col rounded-xl border border-border/80 bg-card/85">
      {/* 顶栏 */}
      <div className="flex items-center justify-between border-b border-border/70 px-3.5 py-2.5">
        <div className="min-w-0 flex items-center gap-2">
          <MessageSquareHeart className="h-4 w-4 shrink-0 text-primary" />
          <div className="truncate">
            <p className="truncate font-serif-cn text-sm font-semibold text-foreground">
              当面论道 · {def.name}
            </p>
            <p className="truncate text-[10px] text-muted-foreground">
              {stage.label} ({rt.relation}) · 心绪：{MOOD_LABELS[rt.mood]}
            </p>
          </div>
        </div>
        <Button
          size="sm"
          variant={giftPickerOpen ? 'default' : 'outline'}
          className="h-7 gap-1 px-2.5 text-xs"
          disabled={chatLoading || isBlocked}
          onClick={() => {
            sfx.click();
            setGiftPickerOpen((v) => !v);
          }}
        >
          <Gift className="h-3.5 w-3.5" />
          当面赠礼 ({save.inventory.reduce((sum, i) => sum + i.count, 0)})
        </Button>
      </div>

      {/* 性格底线与状态提示条 */}
      <div className="border-b border-border/50 bg-black/25 px-3 py-1.5 text-[10px] text-slate-300">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span>
            常驻：<strong className="text-amber-200">{homeScene?.name ?? '宗门各处'}</strong>
            {def.bottomLine && (
              <span className="ml-2 text-rose-300/90">底线：{def.bottomLine}</span>
            )}
          </span>
          {coldRemaining > 0 && (
            <Badge variant="destructive" className="px-1.5 py-0 text-[9px]">
              闭门不见（剩余 {coldRemaining} 旬）
            </Badge>
          )}
        </div>
      </div>

      {/* 若未处于同一场景，提示亲赴当地 */}
      {!isFaceToFace && (
        <div className="border-b border-amber-400/30 bg-amber-950/35 px-3.5 py-2.5 text-xs text-amber-100">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              【{def.name}】此刻正在【{homeScene?.name ?? '别处'}】，须亲赴当面方可交谈、赠礼或双修。
            </span>
            {homeScene && (
              <Button
                size="sm"
                onClick={() => enterScene(def.homeScene, selectedChatChar)}
                className="h-7 shrink-0 bg-amber-400 px-2.5 text-[11px] font-bold text-slate-950 hover:bg-amber-300"
              >
                亲赴拜访
              </Button>
            )}
          </div>
        </div>
      )}

      {/* 从纳戒真实点选赠礼选择条 */}
      {giftPickerOpen && !isBlocked && (
        <div className="border-b border-primary/25 bg-primary/8 p-2.5">
          <p className="mb-1.5 text-[11px] text-amber-200">
            点击纳戒中的真实物品当面赠予 {def.name}：
          </p>
          {save.inventory.length === 0 ? (
            <p className="text-[11px] text-muted-foreground">
              纳戒暂无可赠物品，可通过采药、炼丹、坊市采购或奇遇获取。
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {save.inventory.map((slot) => {
                const item = ITEM_CATALOG[slot.itemId];
                if (!item) return null;
                const isFav = def.favoriteItems.includes(item.id);
                return (
                  <button
                    key={slot.itemId}
                    type="button"
                    onClick={() => handleSendGift(slot.itemId)}
                    className="rounded-md border border-border bg-card px-2 py-1 text-[11px] hover:border-primary hover:text-primary cursor-pointer"
                  >
                    {item.name} ×{slot.count}
                    {isFav ? ' ♥' : ''}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 对话记录 */}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
        {rt.chatHistory.map((msg) => {
          if (msg.role === 'system') {
            return (
              <p key={msg.id} className="text-center text-[11px] text-muted-foreground">
                {msg.content}
              </p>
            );
          }
          const isPlayer = msg.role === 'player';
          return (
            <div key={msg.id} className={`flex flex-col ${isPlayer ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[88%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                  isPlayer
                    ? 'border border-primary/30 bg-primary/20 text-foreground'
                    : 'border border-border/70 bg-secondary/70 text-foreground'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
                {!isPlayer && msg.innerThought && rt.relation >= 25 && (
                  <p className="mt-1.5 border-t border-white/10 pt-1 text-[10px] italic text-amber-300/80">
                    （心声：{msg.innerThought}）
                  </p>
                )}
              </div>
              {!isPlayer && (msg.mood || msg.relationDelta || msg.grantedItemText || msg.grantedStones) && (
                <div className="mt-1 flex flex-wrap items-center gap-1">
                  {msg.mood && (
                    <Badge variant="secondary" className="px-1.5 py-0 text-[9px]">
                      {MOOD_LABELS[msg.mood]}
                    </Badge>
                  )}
                  {typeof msg.relationDelta === 'number' && msg.relationDelta !== 0 && (
                    <Badge
                      variant={msg.relationDelta > 0 ? 'jade' : 'destructive'}
                      className="px-1.5 py-0 text-[9px]"
                    >
                      好感 {msg.relationDelta > 0 ? `+${msg.relationDelta}` : msg.relationDelta}
                    </Badge>
                  )}
                  {msg.grantedItemText && (
                    <Badge className="bg-amber-500/20 px-1.5 py-0 text-[9px] text-amber-200">
                      ✦ 收入纳戒：{msg.grantedItemText}
                    </Badge>
                  )}
                  {msg.grantedStones && msg.grantedStones > 0 && (
                    <Badge className="bg-amber-500/20 px-1.5 py-0 text-[9px] text-amber-200">
                      ✦ 灵石 +{msg.grantedStones}
                    </Badge>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {chatLoading && (
          <div className="flex flex-col items-start">
            <div className="max-w-[88%] rounded-xl border border-primary/35 bg-primary/10 px-3 py-2 text-xs">
              <div className="mb-1 flex items-center justify-between gap-3 text-[10px] text-primary">
                <span className="flex items-center gap-1">
                  <Sparkles className="h-3 w-3 animate-spin" />
                  {def.name}思忖片刻……
                </span>
                <button
                  type="button"
                  onClick={abortChat}
                  className="flex items-center gap-0.5 text-muted-foreground hover:text-red-300 cursor-pointer"
                >
                  <Square className="h-2.5 w-2.5" />
                  停
                </button>
              </div>
              <p className="whitespace-pre-wrap leading-relaxed">
                {chatStreamingText || '对方抬眸望来……'}
              </p>
            </div>
          </div>
        )}

        {chatError && (
          <div className="flex items-start gap-1.5 rounded-lg border border-red-500/35 bg-red-500/10 p-2.5 text-[11px] text-red-200">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
            <span>{chatError}</span>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* 快捷当面交互与输入栏 */}
      <div className="border-t border-border/70 p-2.5">
        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={chatLoading || isBlocked}
            onClick={() => {
              sfx.click();
              sendCharacterChat(`${def.name}近来清修辛苦了，今日特来拜访，愿与你共品一盏灵茶。`);
            }}
            className="rounded-full border border-rose-400/35 bg-rose-500/10 px-2.5 py-0.5 text-[10px] text-rose-200 hover:bg-rose-500/20 cursor-pointer disabled:opacity-45"
          >
            ♥ 寒暄问候
          </button>
          <button
            type="button"
            disabled={chatLoading || isBlocked}
            onClick={() => {
              sfx.click();
              setInput(`近日苦修囊中略紧，${def.name}可否暂借一瓶疗伤散或几块灵石应急？`);
            }}
            className="rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-[10px] text-amber-200 hover:bg-amber-500/20 cursor-pointer disabled:opacity-45"
          >
            ✦ 婉言求助补给
          </button>
          {def.canDualCultivate && (
            <button
              type="button"
              disabled={chatLoading || isBlocked}
              onClick={() => dualCultivate(selectedChatChar)}
              className="flex items-center gap-0.5 rounded-full border border-pink-400/45 bg-pink-500/15 px-2.5 py-0.5 text-[10px] font-medium text-pink-200 hover:bg-pink-500/25 cursor-pointer disabled:opacity-45"
            >
              <Heart className="h-2.5 w-2.5" />
              共参双修
            </button>
          )}
          <button
            type="button"
            disabled={chatLoading || isBlocked}
            onClick={() => impartToCharacter(selectedChatChar)}
            className="flex items-center gap-0.5 rounded-full border border-sky-400/40 bg-sky-500/15 px-2.5 py-0.5 text-[10px] text-sky-200 hover:bg-sky-500/25 cursor-pointer disabled:opacity-45"
          >
            <Zap className="h-2.5 w-2.5" />
            当面传功
          </button>
        </div>
        <form onSubmit={handleSend} className="flex gap-2">
          <Input
            value={input}
            disabled={chatLoading || isBlocked}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              !isFaceToFace
                ? `请先亲赴【${homeScene?.name ?? '其常驻之地'}】再当面交谈`
                : coldRemaining > 0
                  ? `${def.name}正值闭门不见（剩 ${coldRemaining} 旬）`
                  : `当面向${def.name}开口论道或寒暄...`
            }
            className="h-8 flex-1 text-xs"
          />
          <Button type="submit" size="sm" className="h-8 px-3" disabled={chatLoading || isBlocked || !input.trim()}>
            <Send className="h-3.5 w-3.5" />
          </Button>
        </form>
      </div>
    </aside>
  );
}
