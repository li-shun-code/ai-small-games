import { useRef } from 'react';
import { Check, ImagePlus, Trash2, Upload } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { sfx } from '@/core/sfx';
import { usePortraitStore } from '../store/usePortraitStore';

interface PortraitSlot {
  key: string;
  label: string;
  desc: string;
  category: 'heroine' | 'npc' | 'monster' | 'scene';
}

const PORTRAIT_SLOTS: PortraitSlot[] = [
  { key: 'cover', label: '游戏主封面 · 观星阁全景', desc: '首页与创角背景', category: 'scene' },
  { key: 'bg_taisu_terrace', label: '场景 · 太素星台', desc: '星海石台夜景', category: 'scene' },
  { key: 'bg_herb_garden', label: '场景 · 百草悬圃', desc: '晨光瀑布药田', category: 'scene' },
  { key: 'bg_mirage_market', label: '场景 · 沧溟海市', desc: '灯火浮空海市', category: 'scene' },
  { key: 'bg_snow_sword_peak', label: '场景 · 听雪剑坪', desc: '落雪残剑石坪', category: 'scene' },
  { key: 'bg_battle_arena', label: '战斗舞台 · 星海盘龙擂台', desc: '阴阳师斗法全屏背景', category: 'scene' },
  { key: 'shen_yanqiu', label: '沈砚秋 · 听雪剑袍', desc: '常服主立绘', category: 'heroine' },
  { key: 'shen_yanqiu_expr', label: '沈砚秋 · 6格动态序列图', desc: '表情/出剑动态轮播', category: 'heroine' },
  { key: 'shen_yanqiu_outfit_festival', label: '沈砚秋 · 星夜华服', desc: '海市/夜市剧情换装', category: 'heroine' },
  { key: 'shen_yanqiu_outfit_bond', label: '沈砚秋 · 红尘仙婚', desc: '80好感道侣礼服', category: 'heroine' },
  { key: 'jiang_zhiwei', label: '姜知微 · 悬圃杏裳', desc: '常服主立绘', category: 'heroine' },
  { key: 'jiang_zhiwei_expr', label: '姜知微 · 6格动态序列图', desc: '表情/灵草动态轮播', category: 'heroine' },
  { key: 'jiang_zhiwei_outfit_festival', label: '姜知微 · 荷灯盛装', desc: '花灯夜剧情换装', category: 'heroine' },
  { key: 'xie_fuguang', label: '谢扶光 · 绛紫云纱', desc: '常服主立绘', category: 'heroine' },
  { key: 'xie_fuguang_expr', label: '谢扶光 · 6格动态序列图', desc: '表情/折扇动态轮播', category: 'heroine' },
  { key: 'xie_fuguang_outfit_bond', label: '谢扶光 · 双星仙婚', desc: '80好感道侣礼服', category: 'heroine' },
  { key: 'pei_shuying', label: '裴疏影 · 红衣重剑', desc: '常服主立绘', category: 'heroine' },
  { key: 'pei_shuying_expr', label: '裴疏影 · 6格动态序列图', desc: '表情/重剑动态轮播', category: 'heroine' },
  { key: 'yun_qingluo', label: '云清洛 · 素纱星仪', desc: '常服主立绘', category: 'heroine' },
  { key: 'yun_qingluo_expr', label: '云清洛 · 6格动态序列图', desc: '表情/星仪动态轮播', category: 'heroine' },
  { key: 'npc_elder', label: '长老/掌门（复用）', desc: '太素真人 / 顾长风', category: 'npc' },
  { key: 'npc_sect_male', label: '宗门男修（复用）', desc: '陆寒舟 / 裴烈 / 萧沉', category: 'npc' },
  { key: 'npc_sect_female', label: '宗门女修（复用）', desc: '白芷及宗门师姐', category: 'npc' },
  { key: 'npc_merchant', label: '江湖商客（复用）', desc: '九娘 / 墨玄子', category: 'npc' },
  { key: 'boss_star_dragon', label: '太古星渊苍龙', desc: '东方真龙 Boss', category: 'monster' },
  { key: 'monster_nine_tail_fox', label: '九尾赤狐妖', desc: '妖兽 Boss', category: 'monster' },
  { key: 'monster_abyss_beast', label: '玄冥黑蛟 / 荒冢骨妖', desc: '深渊妖兽 Boss', category: 'monster' },
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PortraitStudioDialog({ open, onOpenChange }: Props) {
  const customMap = usePortraitStore((s) => s.customMap);
  const setCustomPortrait = usePortraitStore((s) => s.setCustomPortrait);
  const removeCustomPortrait = usePortraitStore((s) => s.removeCustomPortrait);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleFile = async (key: string, file?: File) => {
    if (!file) return;
    await setCustomPortrait(key, file);
    sfx.chimeReward();
  };

  const importedCount = PORTRAIT_SLOTS.filter((s) => Boolean(customMap[s.key])).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[86vh] max-w-4xl overflow-y-auto border-amber-400/35 bg-[#0e1422]/96">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-serif-cn text-xl text-amber-300">
            <ImagePlus className="h-5 w-5" />
            真人立绘工坊（即拖即用，自动压缩存本地）
          </DialogTitle>
          <DialogDescription>
            将对话中生成的真人剧照/太古真龙图片另存到电脑后，直接点击或拖拽进对应卡槽即可立即替换舞台与战斗立绘（自动压缩为轻量 WebP 保存在浏览器 IndexedDB，刷新不丢失）。已导入 {importedCount}/{PORTRAIT_SLOTS.length} 张。
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PORTRAIT_SLOTS.map((slot) => {
            const preview = customMap[slot.key];
            return (
              <div
                key={slot.key}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  handleFile(slot.key, file);
                }}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-amber-400/20 bg-slate-900/75 p-2.5 transition hover:border-amber-400/60"
              >
                <div className="relative mb-2 h-36 w-full overflow-hidden rounded-lg border border-white/10 bg-slate-950/80">
                  {preview ? (
                    <img
                      src={preview}
                      alt={slot.label}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-1.5 text-slate-400">
                      <Upload className="h-6 w-6 text-amber-400/70" />
                      <span className="text-[11px]">拖拽图片到此 / 点击上传</span>
                      <span className="text-[10px] text-slate-500">{slot.key}.webp</span>
                    </div>
                  )}
                  {preview && (
                    <Badge className="absolute right-2 top-2 gap-1 bg-emerald-600/90 text-[10px] text-white">
                      <Check className="h-3 w-3" />
                      已启用
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-serif-cn text-sm font-semibold text-amber-100">
                      {slot.label}
                    </p>
                    <p className="truncate text-[10px] text-slate-400">{slot.desc}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <input
                      ref={(el) => {
                        inputRefs.current[slot.key] = el;
                      }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        handleFile(slot.key, e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 px-2 text-[11px]"
                      onClick={() => inputRefs.current[slot.key]?.click()}
                    >
                      {preview ? '更换' : '导入'}
                    </Button>
                    {preview && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 text-rose-300 hover:text-rose-200"
                        onClick={() => removeCustomPortrait(slot.key)}
                        title="恢复默认"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
