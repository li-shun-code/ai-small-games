import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LLMConfigDialog } from '@/platform/components/LLMConfigDialog';
import { HubPage } from '@/platform/views/HubPage';

// 路由级代码分割：游戏大厅不打包具体游戏模块，保证首屏极速加载
const WendaoGamePage = lazy(() => import('@/games/wendao-hongchen/WendaoGamePage'));
const QianyuanGamePage = lazy(() => import('@/games/qianyuan-dieying/QianyuanGamePage'));

function GameLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-sm text-primary">
      星轨流转中，正在载入游戏世界...
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={<GameLoadingFallback />}>
        <Routes>
          <Route path="/" element={<HubPage />} />
          <Route path="/games/qianyuan-dieying" element={<QianyuanGamePage />} />
          <Route path="/games/wendao-hongchen" element={<WendaoGamePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <LLMConfigDialog />
    </HashRouter>
  );
}
