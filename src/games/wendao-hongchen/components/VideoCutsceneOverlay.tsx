import { useEffect, useState } from 'react';
import { Film, SkipForward, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VIDEO_CUTSCENES, type CutsceneId } from '../data/cutscenes';

interface Props {
  cutsceneId: CutsceneId | null;
  onClose: () => void;
}

/**
 * 精选 4 个电影级过场视频播放器：
 * - 若 public/assets/games/wendao-hongchen/videos/<id>.mp4 已就位，自动全屏播放高清视频
 * - 若视频尚未生成/上传，自动无感降级为 3.8 秒高燃电影字幕演出，绝不黑屏或报错
 */
export function VideoCutsceneOverlay({ cutsceneId, onClose }: Props) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setVideoFailed(false);
  }, [cutsceneId]);

  useEffect(() => {
    if (!cutsceneId || !videoFailed) return;
    const t = window.setTimeout(onClose, 3800);
    return () => window.clearTimeout(t);
  }, [cutsceneId, videoFailed, onClose]);

  if (!cutsceneId) return null;
  const def = VIDEO_CUTSCENES[cutsceneId];
  if (!def) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black">
      {!videoFailed ? (
        <video
          key={def.videoUrl}
          src={def.videoUrl}
          autoPlay
          playsInline
          muted={muted}
          onEnded={onClose}
          onError={() => setVideoFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${def.fallbackGradient} px-6 text-center`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.16),transparent_62%)]" />
          <div className="relative z-10 max-w-2xl space-y-4">
            <p className="flex items-center justify-center gap-2 text-xs tracking-[0.45em] text-amber-300/85">
              <Sparkles className="h-4 w-4" />
              {def.subtitle}
              <Sparkles className="h-4 w-4" />
            </p>
            <h2 className="font-serif-cn text-3xl font-bold tracking-widest text-amber-100 drop-shadow-[0_4px_24px_rgba(251,191,36,0.5)] sm:text-5xl">
              {def.title}
            </h2>
            <p className="font-serif-cn text-base leading-relaxed text-amber-50/90 sm:text-lg">
              {def.caption}
            </p>
            <p className="pt-2 text-[11px] text-slate-400">
              <Film className="mr-1 inline h-3.5 w-3.5" />
              已预留高清视频 CG 位（放入 {def.id}.mp4 后将自动播放全屏动画）
            </p>
          </div>
        </div>
      )}

      {/* 底部字幕条与右上角控制按钮 */}
      <div className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex justify-center px-6">
        <p className="max-w-2xl rounded-full border border-amber-300/30 bg-black/65 px-5 py-2 text-center font-serif-cn text-sm text-amber-100 backdrop-blur-md">
          {def.caption}
        </p>
      </div>

      <div className="absolute right-5 top-5 z-20 flex items-center gap-2">
        {!videoFailed && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setMuted((m) => !m)}
            className="border-white/25 bg-black/60 text-white backdrop-blur-md hover:bg-white/15"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          onClick={onClose}
          className="gap-1.5 border-amber-300/45 bg-black/65 text-amber-100 backdrop-blur-md hover:bg-amber-500/25"
        >
          <span>跳过 CG</span>
          <SkipForward className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
