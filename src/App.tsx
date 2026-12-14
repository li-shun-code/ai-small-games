import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LLMConfigDialog } from '@/platform/components/LLMConfigDialog';
import { HubPage } from '@/platform/views/HubPage';

// 路由级代码分割：游戏大厅不打包具体游戏模块，保证首屏极速加载
const WendaoGamePage = lazy(() => import('@/games/wendao-hongchen/WendaoGamePage'));
const XiangqinGamePage = lazy(() => import('@/games/xiangqin-simulator/XiangqinGamePage'));
const NeonRacingPage = lazy(() => import('@/games/neon-racing/NeonRacingPage'));
const CyberFPSPage = lazy(() => import('@/games/cyber-fps/CyberFPSPage'));

function GameLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0c111a] text-sm text-[#C5A46D]">
      引擎载入中，正在进入游戏世界...
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={<GameLoadingFallback />}>
        <Routes>
          <Route path="/" element={<HubPage />} />
          <Route path="/games/xiangqin-simulator" element={<XiangqinGamePage />} />
          <Route path="/games/neon-racing" element={<NeonRacingPage />} />
          <Route path="/games/cyber-fps" element={<CyberFPSPage />} />
          <Route path="/games/wendao-hongchen" element={<WendaoGamePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <LLMConfigDialog />
    </HashRouter>
  );
}
