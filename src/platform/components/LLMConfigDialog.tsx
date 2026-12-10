import { useState } from 'react';
import { CheckCircle2, Cpu, Eye, EyeOff, Plus, ShieldCheck, Trash2, XCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { testLLMConnection } from '@/core/llm';
import { sfx } from '@/core/sfx';
import { useLLMStore } from '../store/useLLMStore';

export function LLMConfigDialog() {
  const {
    config,
    dialogOpen,
    setDialogOpen,
    setActiveProfile,
    updateProfile,
    addCustomProfile,
    removeProfile,
  } = useLLMStore();

  const active = config.profiles.find((p) => p.id === config.activeProfileId) ?? config.profiles[0];
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  const handleTest = async () => {
    sfx.click();
    setTesting(true);
    setTestResult(null);
    const res = await testLLMConnection(active);
    setTestResult(res);
    setTesting(false);
    if (res.ok) sfx.chimeReward();
    else sfx.defeat();
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-serif-cn text-xl text-primary">
            <Cpu className="h-5 w-5" />
            浏览器本地模型配置
          </DialogTitle>
          <DialogDescription>
            纯静态托管，你的 API Key 仅保存在当前浏览器 localStorage，绝不上传至任何第三方中转服务器。
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {config.profiles.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  sfx.click();
                  setActiveProfile(p.id);
                  setTestResult(null);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  p.id === active.id
                    ? 'border-primary bg-primary/20 text-primary'
                    : 'border-border bg-secondary/50 text-muted-foreground hover:text-foreground'
                }`}
              >
                {p.name}
              </button>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                sfx.click();
                addCustomProfile();
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              新增预设
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground">配置名称</label>
              <Input
                value={active.name}
                onChange={(e) => updateProfile(active.id, { name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground">模型名称 (Model)</label>
              <Input
                value={active.model}
                placeholder="例如 deepseek-chat / qwen2.5:14b"
                onChange={(e) => updateProfile(active.id, { model: e.target.value })}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs text-muted-foreground">
                OpenAI 兼容接口地址 (Base URL)
              </label>
              <Input
                value={active.baseUrl}
                placeholder="https://api.deepseek.com/v1"
                onChange={(e) => updateProfile(active.id, { baseUrl: e.target.value })}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs text-muted-foreground">
                API Key（本地 Ollama 可留空）
              </label>
              <div className="relative">
                <Input
                  type={showKey ? 'text' : 'password'}
                  value={active.apiKey}
                  placeholder="sk-..."
                  className="pr-10"
                  onChange={(e) => updateProfile(active.id, { apiKey: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground">
                文笔创意度 (Temperature: {active.temperature.toFixed(2)})
              </label>
              <input
                type="range"
                min={0.2}
                max={1.3}
                step={0.05}
                value={active.temperature}
                onChange={(e) =>
                  updateProfile(active.id, { temperature: parseFloat(e.target.value) })
                }
                className="w-full accent-amber-400"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground">单轮最大输出 (Max Tokens)</label>
              <Input
                type="number"
                min={400}
                max={4000}
                step={100}
                value={active.maxTokens}
                onChange={(e) =>
                  updateProfile(active.id, { maxTokens: Math.max(400, Number(e.target.value) || 1200) })
                }
              />
            </div>
          </div>

          {active.baseUrl.includes('localhost') && (
            <div className="rounded-lg border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-200/90">
              本地 Ollama 跨域提示：启动前请执行{' '}
              <code className="rounded bg-black/40 px-1.5 py-0.5 text-amber-300">
                OLLAMA_ORIGINS="*" ollama serve
              </code>
              ，以允许浏览器静态页面直连。
            </div>
          )}

          {testResult && (
            <div
              className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
                testResult.ok
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                  : 'border-red-500/30 bg-red-500/10 text-red-200'
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-2">
              <Badge variant="jade" className="gap-1">
                <ShieldCheck className="h-3 w-3" />
                仅存本地浏览器
              </Badge>
              {config.profiles.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-red-300 hover:text-red-200"
                  onClick={() => removeProfile(active.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  删除预设
                </Button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" disabled={testing} onClick={handleTest}>
                {testing ? '测试连通中...' : '测试连通'}
              </Button>
              <Button
                type="button"
                onClick={() => {
                  sfx.click();
                  setDialogOpen(false);
                }}
              >
                保存并返回
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
