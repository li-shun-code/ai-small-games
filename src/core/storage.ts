import type { LLMConfig, LLMProfile } from './types';

const LLM_CONFIG_KEY = 'ai_games:llm_config:v1';
const DB_NAME = 'ai_small_games_db';
const DB_VERSION = 1;
const STORE_SAVES = 'save_slots';

export const DEFAULT_LLM_PROFILES: LLMProfile[] = [
  {
    id: 'deepseek',
    name: 'DeepSeek 官方',
    baseUrl: 'https://api.deepseek.com/v1',
    apiKey: '',
    model: 'deepseek-chat',
    temperature: 0.85,
    maxTokens: 1200,
  },
  {
    id: 'siliconflow',
    name: 'SiliconFlow (硅基流动)',
    baseUrl: 'https://api.siliconflow.cn/v1',
    apiKey: '',
    model: 'Qwen/Qwen2.5-72B-Instruct',
    temperature: 0.85,
    maxTokens: 1200,
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    apiKey: '',
    model: 'google/gemini-2.5-flash',
    temperature: 0.85,
    maxTokens: 1200,
  },
  {
    id: 'ollama',
    name: '本地 Ollama',
    baseUrl: 'http://localhost:11434/v1',
    apiKey: '',
    model: 'qwen2.5:14b',
    temperature: 0.85,
    maxTokens: 1200,
  },
];

export function loadLLMConfig(): LLMConfig {
  try {
    const raw = localStorage.getItem(LLM_CONFIG_KEY);
    if (!raw) {
      return { activeProfileId: 'deepseek', profiles: DEFAULT_LLM_PROFILES };
    }
    const parsed = JSON.parse(raw) as LLMConfig;
    if (!parsed.profiles?.length) {
      return { activeProfileId: 'deepseek', profiles: DEFAULT_LLM_PROFILES };
    }
    return parsed;
  } catch {
    return { activeProfileId: 'deepseek', profiles: DEFAULT_LLM_PROFILES };
  }
}

export function saveLLMConfig(config: LLMConfig): void {
  localStorage.setItem(LLM_CONFIG_KEY, JSON.stringify(config));
}

export function getActiveLLMProfile(config?: LLMConfig): LLMProfile {
  const cfg = config ?? loadLLMConfig();
  return cfg.profiles.find((p) => p.id === cfg.activeProfileId) ?? cfg.profiles[0];
}

export function isLLMConfigured(profile?: LLMProfile): boolean {
  const p = profile ?? getActiveLLMProfile();
  if (!p.baseUrl.trim() || !p.model.trim()) return false;
  const isLocal = p.baseUrl.includes('localhost') || p.baseUrl.includes('127.0.0.1');
  return isLocal || p.apiKey.trim().length > 0;
}

const SAVE_MIRROR_KEY = 'ai_games:save_slots_mirror:v1';

// IndexedDB 多槽位存档仓库 + localStorage 同步镜像双保险，防止移动端/刷新丢档
function hasLocalStorage(): boolean {
  return typeof localStorage !== 'undefined';
}

function readMirrorMap(): Record<string, SaveSlotRecord<unknown>> {
  if (!hasLocalStorage()) return {};
  try {
    const raw = localStorage.getItem(SAVE_MIRROR_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SaveSlotRecord<unknown>>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeMirrorMap(map: Record<string, SaveSlotRecord<unknown>>): void {
  if (!hasLocalStorage()) return;
  try {
    localStorage.setItem(SAVE_MIRROR_KEY, JSON.stringify(map));
  } catch {
    // 空间不足时仅保留最近 12 条存档并重试，优先保住最新进度与多版本快照
    try {
      const sorted = Object.values(map)
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 12);
      const compact: Record<string, SaveSlotRecord<unknown>> = {};
      for (const item of sorted) compact[item.id] = item;
      localStorage.setItem(SAVE_MIRROR_KEY, JSON.stringify(compact));
    } catch {
      // 忽略配额异常，交由 IndexedDB 兜底
    }
  }
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SAVES)) {
        const store = db.createObjectStore(STORE_SAVES, { keyPath: 'id' });
        store.createIndex('gameId', 'gameId', { unique: false });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export interface SaveSlotRecord<T = unknown> {
  id: string;
  gameId: string;
  slotId: string;
  title: string;
  summary: string;
  updatedAt: number;
  data: T;
}

/** 同步写入 localStorage 镜像，用于页面关闭/切换后台瞬间防丢档 */
export function putSaveSlotSync<T>(record: SaveSlotRecord<T>): void {
  const map = readMirrorMap();
  map[record.id] = record as SaveSlotRecord<unknown>;
  writeMirrorMap(map);
}

export async function putSaveSlot<T>(record: SaveSlotRecord<T>): Promise<void> {
  // 先同步落盘到 localStorage 镜像，即使下一毫秒刷新或强杀页面也不会丢档
  putSaveSlotSync(record);
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      tx.objectStore(STORE_SAVES).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // IndexedDB 在无痕模式或部分移动端 WebView 可能不可用，已由 localStorage 镜像保底
  }
}

export async function getSaveSlot<T>(id: string): Promise<SaveSlotRecord<T> | null> {
  const mirrorRec = (readMirrorMap()[id] as SaveSlotRecord<T> | undefined) ?? null;
  let idbRec: SaveSlotRecord<T> | null = null;
  try {
    const db = await openDB();
    idbRec = await new Promise<SaveSlotRecord<T> | null>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readonly');
      const req = tx.objectStore(STORE_SAVES).get(id);
      req.onsuccess = () => resolve((req.result as SaveSlotRecord<T>) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    idbRec = null;
  }

  if (idbRec && mirrorRec) {
    return mirrorRec.updatedAt >= idbRec.updatedAt ? mirrorRec : idbRec;
  }
  return mirrorRec ?? idbRec ?? null;
}

export async function listGameSaveSlots<T>(gameId: string): Promise<SaveSlotRecord<T>[]> {
  const merged = new Map<string, SaveSlotRecord<T>>();

  for (const rec of Object.values(readMirrorMap())) {
    if (rec.gameId === gameId) {
      merged.set(rec.id, rec as SaveSlotRecord<T>);
    }
  }

  try {
    const db = await openDB();
    const idbList = await new Promise<SaveSlotRecord<T>[]>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readonly');
      const idx = tx.objectStore(STORE_SAVES).index('gameId');
      const req = idx.getAll(gameId);
      req.onsuccess = () => resolve((req.result as SaveSlotRecord<T>[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    for (const rec of idbList) {
      const prev = merged.get(rec.id);
      if (!prev || rec.updatedAt > prev.updatedAt) {
        merged.set(rec.id, rec);
      }
    }
  } catch {
    // 仅使用 localStorage 镜像结果
  }

  return Array.from(merged.values()).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function deleteSaveSlot(id: string): Promise<void> {
  const map = readMirrorMap();
  if (id in map) {
    delete map[id];
    writeMirrorMap(map);
  }
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      tx.objectStore(STORE_SAVES).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // 忽略 IndexedDB 异常
  }
}
