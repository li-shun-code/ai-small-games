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

// IndexedDB 多槽位存档仓库
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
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

export async function putSaveSlot<T>(record: SaveSlotRecord<T>): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SAVES, 'readwrite');
    tx.objectStore(STORE_SAVES).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getSaveSlot<T>(id: string): Promise<SaveSlotRecord<T> | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SAVES, 'readonly');
    const req = tx.objectStore(STORE_SAVES).get(id);
    req.onsuccess = () => resolve((req.result as SaveSlotRecord<T>) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function listGameSaveSlots<T>(gameId: string): Promise<SaveSlotRecord<T>[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SAVES, 'readonly');
    const idx = tx.objectStore(STORE_SAVES).index('gameId');
    const req = idx.getAll(gameId);
    req.onsuccess = () => {
      const list = (req.result as SaveSlotRecord<T>[]) ?? [];
      list.sort((a, b) => b.updatedAt - a.updatedAt);
      resolve(list);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function deleteSaveSlot(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SAVES, 'readwrite');
    tx.objectStore(STORE_SAVES).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
