import { create } from 'zustand';

const DB_NAME = 'xinghe-custom-portraits';
const STORE_NAME = 'portraits';

function openPortraitDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGetAll(): Promise<Record<string, string>> {
  try {
    const db = await openPortraitDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const out: Record<string, string> = {};
      const cursorReq = store.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          out[String(cursor.key)] = String(cursor.value);
          cursor.continue();
        } else {
          resolve(out);
        }
      };
      cursorReq.onerror = () => reject(cursorReq.error);
    });
  } catch {
    return {};
  }
}

async function idbPut(key: string, dataUrl: string): Promise<void> {
  const db = await openPortraitDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(dataUrl, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(key: string): Promise<void> {
  const db = await openPortraitDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** 将用户拖入的图片在浏览器内压缩为轻量 WebP DataURL（最大边 720px，体积通常 < 60KB） */
export async function compressImageFileToWebp(file: File, maxDim = 720): Promise<string> {
  const rawUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = rawUrl;
    });
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 不可用');
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/webp', 0.82);
  } finally {
    URL.revokeObjectURL(rawUrl);
  }
}

interface PortraitStore {
  loaded: boolean;
  customMap: Record<string, string>;
  loadCustomPortraits: () => Promise<void>;
  setCustomPortrait: (assetKey: string, file: File) => Promise<void>;
  removeCustomPortrait: (assetKey: string) => Promise<void>;
}

export const usePortraitStore = create<PortraitStore>((set, get) => ({
  loaded: false,
  customMap: {},
  loadCustomPortraits: async () => {
    if (get().loaded) return;
    const all = await idbGetAll();
    set({ customMap: all, loaded: true });
  },
  setCustomPortrait: async (assetKey, file) => {
    const dataUrl = await compressImageFileToWebp(file, assetKey.includes('expr') ? 1080 : 760);
    await idbPut(assetKey, dataUrl);
    set((s) => ({ customMap: { ...s.customMap, [assetKey]: dataUrl } }));
  },
  removeCustomPortrait: async (assetKey) => {
    await idbDelete(assetKey);
    set((s) => {
      const next = { ...s.customMap };
      delete next[assetKey];
      return { customMap: next };
    });
  },
}));

/** 从路径如 ./assets/games/wendao-hongchen/shen_yanqiu.webp 提取 assetKey = shen_yanqiu */
export function extractAssetKey(url?: string): string {
  if (!url) return '';
  const base = url.split('/').pop() ?? '';
  return base.replace(/\.(webp|png|jpg|jpeg)$/i, '');
}
